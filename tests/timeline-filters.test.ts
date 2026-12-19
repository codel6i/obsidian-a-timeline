import { describe, expect, it } from 'vitest';
import {
  EMPTY_FILTERS,
  availableTags,
  filterEntries,
  groupEntriesByMonth,
  hasActiveFilters,
  normalizeFilters,
  searchTokens,
} from '../src/timeline-filters';
import type { JournalEntry, MoodRecord, MoodScore } from '../src/types';

function entry(date: string, over: Partial<JournalEntry> = {}): JournalEntry {
  return {
    path: 'Daily/' + date + '.md',
    basename: date,
    date,
    title: 'Title ' + date,
    excerpt: 'Excerpt ' + date,
    tags: [],
    favorite: false,
    cover: null,
    wordCount: 10,
    mtime: 0,
    searchText: ('title ' + date + ' excerpt ' + date + ' body ' + date).toLowerCase(),
    ...over,
  };
}

function mood(score: MoodScore): MoodRecord {
  return { score, labels: [], note: '', recordedAt: 't', updatedAt: 't' };
}

const noMood = () => undefined;

describe('timeline-filters: normalize', () => {
  it('returns an empty filter when input is missing', () => {
    expect(normalizeFilters(null)).toEqual(EMPTY_FILTERS);
    expect(normalizeFilters(undefined)).toEqual(EMPTY_FILTERS);
  });

  it('drops invalid dates and mood scores', () => {
    const filters = normalizeFilters({ from: '2026-99-99', to: '2026-01-02', moods: [0, 3, -2, 0] as unknown as MoodScore[] });
    expect(filters.from).toBe('');
    expect(filters.to).toBe('2026-01-02');
    expect(filters.moods).toEqual([0, -2]);
  });

  it('falls back to defaults for unknown enum values', () => {
    const filters = normalizeFilters({ cover: 'weird' as never, query: 42 as never });
    expect(filters.cover).toBe('any');
    expect(filters.query).toBe('');
  });

  it('detects whether any filter is active', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, query: '  ' })).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, query: 'x' })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, favoriteOnly: true })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, moods: [1] })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, cover: 'with' })).toBe(true);
  });

  it('splits search tokens on whitespace', () => {
    expect(searchTokens('  Foo   bar ')).toEqual(['foo', 'bar']);
    expect(searchTokens('')).toEqual([]);
  });
});

describe('timeline-filters: filterEntries', () => {
  const entries = [
    entry('2026-03-01', { tags: ['work'], favorite: true, cover: 'a.png' }),
    entry('2026-02-15', { tags: ['life'], searchText: 'title 2026-02-15 special needle' }),
    entry('2026-01-10', { tags: ['work', 'life'] }),
  ];

  it('returns everything for empty filters', () => {
    expect(filterEntries(entries, EMPTY_FILTERS, noMood)).toHaveLength(3);
  });

  it('filters by inclusive date range', () => {
    const result = filterEntries(entries, { ...EMPTY_FILTERS, from: '2026-02-15', to: '2026-03-01' }, noMood);
    expect(result.map((e) => e.date)).toEqual(['2026-03-01', '2026-02-15']);
  });

  it('applies only from or only to bounds', () => {
    expect(filterEntries(entries, { ...EMPTY_FILTERS, from: '2026-02-15' }, noMood)).toHaveLength(2);
    expect(filterEntries(entries, { ...EMPTY_FILTERS, to: '2026-01-10' }, noMood)).toHaveLength(1);
  });

  it('filters by favorites', () => {
    expect(filterEntries(entries, { ...EMPTY_FILTERS, favoriteOnly: true }, noMood).map((e) => e.date)).toEqual(['2026-03-01']);
  });

  it('filters by tag case-insensitively', () => {
    expect(filterEntries(entries, { ...EMPTY_FILTERS, tag: 'WORK' }, noMood)).toHaveLength(2);
  });

  it('filters by cover presence', () => {
    expect(filterEntries(entries, { ...EMPTY_FILTERS, cover: 'with' }, noMood)).toHaveLength(1);
    expect(filterEntries(entries, { ...EMPTY_FILTERS, cover: 'without' }, noMood)).toHaveLength(2);
  });

  it('requires every search token to match', () => {
    expect(filterEntries(entries, { ...EMPTY_FILTERS, query: 'SPECIAL needle' }, noMood)).toHaveLength(1);
    expect(filterEntries(entries, { ...EMPTY_FILTERS, query: 'special missing' }, noMood)).toHaveLength(0);
  });

  it('treats hash-prefixed tokens as tag filters', () => {
    expect(filterEntries(entries, { ...EMPTY_FILTERS, query: '#work' }, noMood)).toHaveLength(2);
    expect(filterEntries(entries, { ...EMPTY_FILTERS, query: '#work #life' }, noMood)).toHaveLength(1);
    expect(filterEntries(entries, { ...EMPTY_FILTERS, query: '#unknown' }, noMood)).toHaveLength(0);
  });

  it('filters by mood score', () => {
    const moodByDate = (date: string) => (date === '2026-02-15' ? mood(2) : date === '2026-03-01' ? mood(-1) : undefined);
    expect(filterEntries(entries, { ...EMPTY_FILTERS, moods: [2] }, moodByDate).map((e) => e.date)).toEqual(['2026-02-15']);
    expect(filterEntries(entries, { ...EMPTY_FILTERS, moods: [2, -1] }, moodByDate)).toHaveLength(2);
    expect(filterEntries(entries, { ...EMPTY_FILTERS, moods: [0] }, moodByDate)).toHaveLength(0);
  });

  it('combines filters with AND semantics', () => {
    const result = filterEntries(
      entries,
      { ...EMPTY_FILTERS, tag: 'work', favoriteOnly: true, query: 'title' },
      noMood,
    );
    expect(result.map((e) => e.date)).toEqual(['2026-03-01']);
  });
});

describe('timeline-filters: grouping and tags', () => {
  const entries = [
    entry('2026-03-01', { tags: ['work'] }),
    entry('2026-02-15', { tags: ['life', 'work'] }),
    entry('2026-01-10', { tags: ['life'] }),
    entry('2025-12-31', { tags: ['travel'] }),
  ];

  it('groups entries by month newest first', () => {
    const groups = groupEntriesByMonth(entries, 'zh');
    expect(groups.map((g) => g.key)).toEqual(['2026-03', '2026-02', '2026-01', '2025-12']);
    expect(groups[0].label).toBe('2026年3月');
    expect(groups[3].label).toBe('2025年12月');
  });

  it('sorts entries inside a group by date descending', () => {
    const groups = groupEntriesByMonth(
      [entry('2026-03-01'), entry('2026-03-20'), entry('2026-03-10')],
      'en',
    );
    expect(groups).toHaveLength(1);
    expect(groups[0].label).toBe('March 2026');
    expect(groups[0].entries.map((e) => e.date)).toEqual(['2026-03-20', '2026-03-10', '2026-03-01']);
  });

  it('lists available tags by frequency then name', () => {
    expect(availableTags(entries)).toEqual(['life', 'work', 'travel']);
  });

  it('handles entries without tags', () => {
    expect(availableTags([entry('2026-01-01')])).toEqual([]);
  });
});
