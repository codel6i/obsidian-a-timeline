import { describe, expect, it } from 'vitest';
import {
  averageMood,
  computeStreak,
  longestStreak,
  moodDistribution,
  moodTrend,
} from '../src/mood-stats';
import type { MoodRecord, MoodScore } from '../src/types';

function records(entries: Array<[string, MoodScore]>): Record<string, MoodRecord> {
  const out: Record<string, MoodRecord> = {};
  for (const [date, score] of entries) {
    out[date] = { score, labels: [], note: '', recordedAt: 'r', updatedAt: 'u' };
  }
  return out;
}

describe('moodDistribution', () => {
  it('counts records per score, including zeros', () => {
    const dist = moodDistribution(records([['2026-01-01', 2], ['2026-01-02', 2], ['2026-01-03', -1], ['2026-01-04', 0]]));
    expect(dist).toEqual({ '-2': 0, '-1': 1, '0': 1, '1': 0, '2': 2 });
  });

  it('returns all zeros for an empty map', () => {
    expect(moodDistribution({})).toEqual({ '-2': 0, '-1': 0, '0': 0, '1': 0, '2': 0 });
  });
});

describe('averageMood', () => {
  it('returns null without records', () => {
    expect(averageMood({})).toBeNull();
  });

  it('averages scores', () => {
    expect(averageMood(records([['2026-01-01', 2], ['2026-01-02', 0]]))).toBe(1);
    expect(averageMood(records([['2026-01-01', -2], ['2026-01-02', 1], ['2026-01-03', 0]]))).toBeCloseTo(-0.333, 2);
  });
});

describe('computeStreak', () => {
  it('returns 0 without records', () => {
    expect(computeStreak({}, '2026-01-10')).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    const rec = records([['2026-01-08', 1], ['2026-01-09', 1], ['2026-01-10', 1]]);
    expect(computeStreak(rec, '2026-01-10')).toBe(3);
  });

  it('keeps the streak alive when today is missing but yesterday exists', () => {
    const rec = records([['2026-01-08', 1], ['2026-01-09', 1]]);
    expect(computeStreak(rec, '2026-01-10')).toBe(2);
  });

  it('returns 0 when neither today nor yesterday is recorded', () => {
    const rec = records([['2026-01-07', 1]]);
    expect(computeStreak(rec, '2026-01-10')).toBe(0);
  });

  it('stops at a gap', () => {
    const rec = records([['2026-01-10', 1], ['2026-01-09', 1], ['2026-01-07', 1]]);
    expect(computeStreak(rec, '2026-01-10')).toBe(2);
  });

  it('works across month and year boundaries', () => {
    const rec = records([['2025-12-30', 1], ['2025-12-31', 1], ['2026-01-01', 1]]);
    expect(computeStreak(rec, '2026-01-01')).toBe(3);
  });
});

describe('moodTrend', () => {
  it('returns a point per day ending at the given date', () => {
    const rec = records([['2026-01-08', 2], ['2026-01-10', -1]]);
    const trend = moodTrend(rec, '2026-01-10', 7);
    expect(trend).toHaveLength(7);
    expect(trend[0].date).toBe('2026-01-04');
    expect(trend[6].date).toBe('2026-01-10');
    expect(trend[6].score).toBe(-1);
    expect(trend[0].score).toBeNull();
  });

  it('defaults to 7 days and clamps tiny values', () => {
    expect(moodTrend({}, '2026-01-10')).toHaveLength(7);
    expect(moodTrend({}, '2026-01-10', 0)).toHaveLength(1);
  });
});

describe('longestStreak', () => {
  it('finds the longest consecutive run', () => {
    const rec = records([
      ['2026-01-01', 1], ['2026-01-02', 1], ['2026-01-03', 1],
      ['2026-01-05', 1], ['2026-01-06', 1],
    ]);
    expect(longestStreak(rec)).toBe(3);
  });

  it('handles empty and single-day maps', () => {
    expect(longestStreak({})).toBe(0);
    expect(longestStreak(records([['2026-01-01', 0]]))).toBe(1);
  });
});
