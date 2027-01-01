import type { MoodRecord, MoodScore } from './types';
import { addDaysIso, daysInMonth, pad2 } from './date-utils';
import { MOOD_OPTIONS } from './mood';
import { averageMood, computeStreak, moodDistribution } from './mood-stats';

/** Time window the board summarises. `month` / `year` follow the month shown by the calendar. */
export type MoodRangeKey = 'month' | '30d' | '90d' | 'year' | 'all';

export const MOOD_RANGE_KEYS: readonly MoodRangeKey[] = ['month', '30d', '90d', 'year', 'all'];

export function isMoodRangeKey(value: unknown): value is MoodRangeKey {
  return typeof value === 'string' && (MOOD_RANGE_KEYS as readonly string[]).includes(value);
}

export interface MoodRangeBounds {
  /** Inclusive ISO date bounds. */
  from: string;
  to: string;
}

export interface MoodRangeContext {
  /** Today in YYYY-MM-DD form. */
  today: string;
  /** Month currently shown by the calendar (month is 0-based). */
  year: number;
  month: number;
}

/** Inclusive bounds for a range key; `null` means "every record" (no bounds at all). */
export function resolveMoodRange(key: MoodRangeKey, context: MoodRangeContext): MoodRangeBounds | null {
  switch (key) {
    case 'month': {
      const last = daysInMonth(context.year, context.month);
      const prefix = `${context.year}-${pad2(context.month + 1)}`;
      return { from: `${prefix}-01`, to: `${prefix}-${pad2(last)}` };
    }
    case '30d':
      return { from: addDaysIso(context.today, -29), to: context.today };
    case '90d':
      return { from: addDaysIso(context.today, -89), to: context.today };
    case 'year':
      return { from: `${context.year}-01-01`, to: `${context.year}-12-31` };
    case 'all':
      return null;
  }
}

export function inMoodRange(date: string, bounds: MoodRangeBounds | null): boolean {
  if (!bounds) return true;
  return date >= bounds.from && date <= bounds.to;
}

export interface MoodLabelOption {
  /** Label as first written on a record. */
  label: string;
  /** Number of days carrying the label inside the range. */
  days: number;
}

/** Labels used by the mood records inside the range, most used first. */
export function moodLabelOptions(
  records: Record<string, MoodRecord>,
  bounds: MoodRangeBounds | null,
): MoodLabelOption[] {
  const counts = new Map<string, MoodLabelOption>();
  for (const [date, record] of Object.entries(records)) {
    if (!inMoodRange(date, bounds)) continue;
    for (const raw of record.labels) {
      const key = raw.toLowerCase();
      const existing = counts.get(key);
      if (existing) existing.days += 1;
      else counts.set(key, { label: raw, days: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.days - a.days || a.label.localeCompare(b.label));
}

/** Records inside the range that carry the label (case-insensitive); every label when empty. */
export function filterMoodRecords(
  records: Record<string, MoodRecord>,
  bounds: MoodRangeBounds | null,
  label: string,
): Record<string, MoodRecord> {
  const wanted = label.trim().toLowerCase();
  const filtered: Record<string, MoodRecord> = {};
  for (const [date, record] of Object.entries(records)) {
    if (!inMoodRange(date, bounds)) continue;
    if (wanted && !record.labels.some((item) => item.toLowerCase() === wanted)) continue;
    filtered[date] = record;
  }
  return filtered;
}

export interface MoodBoardRow {
  score: MoodScore;
  count: number;
  /** Share of the recorded days, rounded to a whole percent. */
  percent: number;
}

export interface MoodBoard {
  /** Days with a mood record in the selected range + label. */
  days: number;
  average: number | null;
  /** Average formatted with an explicit sign, e.g. `+0.3`. */
  averageText: string;
  /** Mood level whose face sits next to the average (see `averageFaceScore`). */
  averageScore: MoodScore;
  /** Consecutive days up to today (not cut off by the range: a streak may span months). */
  streak: number;
  rows: MoodBoardRow[];
  /** Largest row count — the distribution bars are scaled against it. */
  maxCount: number;
}

export function formatMoodAverage(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return '0.0';
  return (rounded > 0 ? '+' : '-') + Math.abs(rounded).toFixed(1);
}

/**
 * Face shown next to the average: rounded away from zero, so a slightly positive
 * average (+0.3) shows the "good" face instead of the neutral one and the sign of
 * the average stays visible at a glance.
 */
export function averageFaceScore(value: number | null): MoodScore {
  if (value === null || !Number.isFinite(value) || value === 0) return 0;
  const away = value > 0 ? Math.ceil(value) : Math.floor(value);
  return Math.max(-2, Math.min(2, away)) as MoodScore;
}

export interface MoodBoardOptions extends MoodRangeContext {
  range: MoodRangeKey;
  /** Mood label to filter by; '' for every label. */
  label: string;
}

export function buildMoodBoard(
  records: Record<string, MoodRecord>,
  options: MoodBoardOptions,
): MoodBoard {
  const bounds = resolveMoodRange(options.range, options);
  const filtered = filterMoodRecords(records, bounds, options.label);
  const distribution = moodDistribution(filtered);
  const days = Object.keys(filtered).length;
  const average = averageMood(filtered);
  const rows: MoodBoardRow[] = MOOD_OPTIONS.map((option) => {
    const count = distribution[option.score] ?? 0;
    return { score: option.score, count, percent: days > 0 ? Math.round((count / days) * 100) : 0 };
  });
  return {
    days,
    average,
    averageText: formatMoodAverage(average),
    averageScore: averageFaceScore(average),
    // the streak always runs up to today, so it is only narrowed by the label, not by the range
    streak: computeStreak(filterMoodRecords(records, null, options.label), options.today),
    rows,
    maxCount: Math.max(0, ...rows.map((row) => row.count)),
  };
}
