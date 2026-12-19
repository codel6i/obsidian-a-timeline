import type { MoodRecord, MoodScore } from './types';
import { addDaysIso } from './date-utils';

export function moodDistribution(records: Record<string, MoodRecord>): Record<MoodScore, number> {
  const distribution: Record<MoodScore, number> = { '-2': 0, '-1': 0, '0': 0, '1': 0, '2': 0 } as Record<MoodScore, number>;
  for (const record of Object.values(records)) {
    distribution[record.score] = (distribution[record.score] ?? 0) + 1;
  }
  return distribution;
}

export function averageMood(records: Record<string, MoodRecord>): number | null {
  const values: number[] = Object.values(records).map((record) => record.score);
  if (values.length === 0) return null;
  const sum = values.reduce((total, value) => total + value, 0);
  return sum / values.length;
}

/**
 * Consecutive days with a mood record, ending today (or yesterday when today is
 * not recorded yet, so the streak stays alive until the day ends).
 */
export function computeStreak(records: Record<string, MoodRecord>, today: string): number {
  let cursor = today;
  if (!records[cursor]) {
    const yesterday = addDaysIso(today, -1);
    if (!records[yesterday]) return 0;
    cursor = yesterday;
  }
  let streak = 0;
  while (records[cursor]) {
    streak += 1;
    cursor = addDaysIso(cursor, -1);
  }
  return streak;
}

export interface MoodTrendPoint {
  date: string;
  score: MoodScore | null;
}

export function moodTrend(
  records: Record<string, MoodRecord>,
  endIso: string,
  days: number = 7,
): MoodTrendPoint[] {
  const points: MoodTrendPoint[] = [];
  const count = Math.max(1, Math.floor(days));
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = addDaysIso(endIso, -offset);
    points.push({ date, score: records[date]?.score ?? null });
  }
  return points;
}

export function longestStreak(records: Record<string, MoodRecord>): number {
  const dates = Object.keys(records).sort();
  if (dates.length === 0) return 0;
  let longest = 1;
  let current = 1;
  for (let i = 1; i < dates.length; i += 1) {
    if (addDaysIso(dates[i - 1], 1) === dates[i]) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}
