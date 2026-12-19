import type { JournalEntry, MoodRecord, MoodScore, ResolvedLanguage } from './types';
import { formatMonthTitle, isValidIsoDate } from './date-utils';
import { isMoodScore } from './mood';

export type CoverFilter = 'any' | 'with' | 'without';

export interface TimelineFilters {
  query: string;
  from: string;
  to: string;
  moods: MoodScore[];
  favoriteOnly: boolean;
  tag: string;
  cover: CoverFilter;
}

export const EMPTY_FILTERS: TimelineFilters = {
  query: '',
  from: '',
  to: '',
  moods: [],
  favoriteOnly: false,
  tag: '',
  cover: 'any',
};

export function normalizeFilters(input: Partial<TimelineFilters> | null | undefined): TimelineFilters {
  const raw = input ?? {};
  const moods: MoodScore[] = Array.isArray(raw.moods)
    ? [...new Set(raw.moods.filter((value): value is MoodScore => isMoodScore(value)))]
    : [];
  const cover: CoverFilter =
    raw.cover === 'with' || raw.cover === 'without' || raw.cover === 'any' ? raw.cover : 'any';
  return {
    query: typeof raw.query === 'string' ? raw.query : '',
    from: typeof raw.from === 'string' && isValidIsoDate(raw.from) ? raw.from : '',
    to: typeof raw.to === 'string' && isValidIsoDate(raw.to) ? raw.to : '',
    moods,
    favoriteOnly: raw.favoriteOnly === true,
    tag: typeof raw.tag === 'string' ? raw.tag : '',
    cover,
  };
}

export function hasActiveFilters(filters: TimelineFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.from !== '' ||
    filters.to !== '' ||
    filters.moods.length > 0 ||
    filters.favoriteOnly ||
    filters.tag !== '' ||
    filters.cover !== 'any'
  );
}

export function searchTokens(query: string): string[] {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

export function filterEntries(
  entries: JournalEntry[],
  filters: TimelineFilters,
  getMood: (date: string) => MoodRecord | undefined,
): JournalEntry[] {
  const normalized = normalizeFilters(filters);
  const tokens = searchTokens(normalized.query);
  const tagFilter = normalized.tag.trim().toLowerCase();
  return entries.filter((entry) => {
    if (normalized.from && entry.date < normalized.from) return false;
    if (normalized.to && entry.date > normalized.to) return false;
    if (normalized.favoriteOnly && !entry.favorite) return false;
    if (tagFilter) {
      if (!entry.tags.some((tag) => tag.toLowerCase() === tagFilter)) return false;
    }
    if (normalized.cover === 'with' && !entry.cover) return false;
    if (normalized.cover === 'without' && entry.cover) return false;
    if (normalized.moods.length > 0) {
      const mood = getMood(entry.date);
      if (!mood || !normalized.moods.includes(mood.score)) return false;
    }
    for (const token of tokens) {
      if (token.startsWith('#')) {
        const wanted = token.slice(1);
        if (!wanted) continue;
        if (!entry.tags.some((tag) => tag.toLowerCase() === wanted)) return false;
      } else if (!entry.searchText.includes(token)) {
        return false;
      }
    }
    return true;
  });
}

export interface TimelineGroup {
  key: string;
  label: string;
  entries: JournalEntry[];
}

export function groupEntriesByMonth(entries: JournalEntry[], lang: ResolvedLanguage): TimelineGroup[] {
  const groups = new Map<string, JournalEntry[]>();
  for (const entry of entries) {
    const key = entry.date.slice(0, 7);
    const list = groups.get(key) ?? [];
    list.push(entry);
    groups.set(key, list);
  }
  return [...groups.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([key, list]) => ({
      key,
      label: formatMonthTitle(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, lang),
      entries: [...list].sort(
        (a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path),
      ),
    }));
}

export function availableTags(entries: JournalEntry[]): string[] {
  const counts = new Map<string, { label: string; count: number }>();
  for (const entry of entries) {
    for (const tag of entry.tags) {
      const key = tag.toLowerCase();
      const existing = counts.get(key);
      if (existing) existing.count += 1;
      else counts.set(key, { label: tag, count: 1 });
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .map((item) => item.label);
}
