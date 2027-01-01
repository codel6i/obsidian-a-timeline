// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  MOOD_RANGE_KEYS,
  averageFaceScore,
  buildMoodBoard,
  filterMoodRecords,
  formatMoodAverage,
  inMoodRange,
  isMoodRangeKey,
  moodLabelOptions,
  resolveMoodRange,
} from '../src/mood-board';
import { moodFaceSvg, renderMoodFace } from '../src/mood-faces';
import type { MoodRecord, MoodScore } from '../src/types';

function record(score: MoodScore, labels: string[] = []): MoodRecord {
  return { score, labels, note: '', recordedAt: 'r', updatedAt: 'u' };
}

function records(entries: Array<[string, MoodScore, string[]?]>): Record<string, MoodRecord> {
  const out: Record<string, MoodRecord> = {};
  for (const [date, score, labels] of entries) out[date] = record(score, labels ?? []);
  return out;
}

// The 14 days of the reference design: awful 2, bad 3, neutral 1, good 5, great 3,
// average +0.3 and a 7-day streak ending today (2026-12-19).
const DECEMBER = records([
  ['2026-12-01', -2, ['life']],
  ['2026-12-02', -2, ['work']],
  ['2026-12-03', -1, ['life']],
  ['2026-12-04', -1, ['reading']],
  ['2026-12-05', -1, ['work']],
  ['2026-12-06', 0, ['life']],
  ['2026-12-07', 1, ['reading']],
  ['2026-12-13', 1, ['life']],
  ['2026-12-14', 1, ['work']],
  ['2026-12-15', 1, ['reading']],
  ['2026-12-16', 2, ['life']],
  ['2026-12-17', 2, ['reading']],
  ['2026-12-18', 2, ['work']],
  ['2026-12-19', 1, ['life']],
]);

const CONTEXT = { today: '2026-12-19', year: 2026, month: 11 };

describe('resolveMoodRange', () => {
  it('follows the month shown by the calendar', () => {
    expect(resolveMoodRange('month', CONTEXT)).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(resolveMoodRange('month', { ...CONTEXT, year: 2024, month: 1 })).toEqual({
      from: '2024-02-01',
      to: '2024-02-29',
    });
  });

  it('counts the last 30 / 90 days inclusively, ending today', () => {
    expect(resolveMoodRange('30d', CONTEXT)).toEqual({ from: '2026-11-20', to: '2026-12-19' });
    expect(resolveMoodRange('90d', CONTEXT)).toEqual({ from: '2026-09-21', to: '2026-12-19' });
  });

  it('covers the calendar year and everything for "all"', () => {
    expect(resolveMoodRange('year', CONTEXT)).toEqual({ from: '2026-01-01', to: '2026-12-31' });
    expect(resolveMoodRange('all', CONTEXT)).toBeNull();
  });

  it('treats a null range as unbounded', () => {
    expect(inMoodRange('1999-01-01', null)).toBe(true);
    expect(inMoodRange('2026-12-19', { from: '2026-12-01', to: '2026-12-31' })).toBe(true);
    expect(inMoodRange('2026-11-30', { from: '2026-12-01', to: '2026-12-31' })).toBe(false);
    expect(inMoodRange('2027-01-01', { from: '2026-12-01', to: '2026-12-31' })).toBe(false);
  });

  it('only accepts known range keys', () => {
    expect(MOOD_RANGE_KEYS).toEqual(['month', '30d', '90d', 'year', 'all']);
    expect(isMoodRangeKey('30d')).toBe(true);
    expect(isMoodRangeKey('7d')).toBe(false);
    expect(isMoodRangeKey(null)).toBe(false);
  });
});

describe('moodLabelOptions', () => {
  it('counts the days of every label inside the range, most used first', () => {
    expect(moodLabelOptions(DECEMBER, resolveMoodRange('month', CONTEXT))).toEqual([
      { label: 'life', days: 6 },
      { label: 'reading', days: 4 },
      { label: 'work', days: 4 },
    ]);
  });

  it('merges labels that differ only by case and keeps the first spelling', () => {
    const data = records([
      ['2026-12-01', 1, ['Life']],
      ['2026-12-02', 1, ['life']],
      ['2026-12-03', 1, ['LIFE']],
    ]);
    expect(moodLabelOptions(data, null)).toEqual([{ label: 'Life', days: 3 }]);
  });

  it('ignores records outside the range', () => {
    const data = records([
      ['2026-11-30', 1, ['old']],
      ['2026-12-01', 1, ['new']],
    ]);
    expect(moodLabelOptions(data, resolveMoodRange('month', CONTEXT))).toEqual([{ label: 'new', days: 1 }]);
  });
});

describe('filterMoodRecords', () => {
  it('applies the range and the label together', () => {
    const range = resolveMoodRange('month', CONTEXT);
    expect(Object.keys(filterMoodRecords(DECEMBER, range, ''))).toHaveLength(14);
    expect(Object.keys(filterMoodRecords(DECEMBER, range, 'life'))).toEqual([
      '2026-12-01',
      '2026-12-03',
      '2026-12-06',
      '2026-12-13',
      '2026-12-16',
      '2026-12-19',
    ]);
  });

  it('matches labels case-insensitively and trims the filter', () => {
    expect(Object.keys(filterMoodRecords(DECEMBER, null, '  LIFE '))).toHaveLength(6);
    expect(Object.keys(filterMoodRecords(DECEMBER, null, 'missing'))).toHaveLength(0);
  });
});

describe('formatMoodAverage', () => {
  it('always shows the sign and one decimal', () => {
    expect(formatMoodAverage(0.2857)).toBe('+0.3');
    expect(formatMoodAverage(-0.36)).toBe('-0.4');
    expect(formatMoodAverage(0)).toBe('0.0');
    expect(formatMoodAverage(0.04)).toBe('0.0');
    expect(formatMoodAverage(2)).toBe('+2.0');
  });

  it('shows a dash without records', () => {
    expect(formatMoodAverage(null)).toBe('—');
    expect(formatMoodAverage(Number.NaN)).toBe('—');
  });
});

describe('averageFaceScore', () => {
  it('rounds away from zero so the sign stays visible', () => {
    expect(averageFaceScore(0.2857)).toBe(1);
    expect(averageFaceScore(-0.2857)).toBe(-1);
    expect(averageFaceScore(0)).toBe(0);
    expect(averageFaceScore(null)).toBe(0);
  });

  it('clamps to the five mood levels', () => {
    expect(averageFaceScore(1.2)).toBe(2);
    expect(averageFaceScore(-1.2)).toBe(-2);
    expect(averageFaceScore(5)).toBe(2);
    expect(averageFaceScore(-5)).toBe(-2);
  });
});

describe('buildMoodBoard', () => {
  it('summarises the reference month', () => {
    const board = buildMoodBoard(DECEMBER, { ...CONTEXT, range: 'month', label: '' });
    expect(board.days).toBe(14);
    expect(board.averageText).toBe('+0.3');
    expect(board.averageScore).toBe(1);
    expect(board.streak).toBe(7);
    expect(board.maxCount).toBe(5);
    expect(board.rows.map((row) => [row.score, row.count, row.percent])).toEqual([
      [-2, 2, 14],
      [-1, 3, 21],
      [0, 1, 7],
      [1, 5, 36],
      [2, 3, 21],
    ]);
  });

  it('narrows the numbers by label', () => {
    const board = buildMoodBoard(DECEMBER, { ...CONTEXT, range: 'month', label: 'work' });
    expect(board.days).toBe(4);
    expect(board.rows.map((row) => row.count)).toEqual([1, 1, 0, 1, 1]);
    expect(board.rows.map((row) => row.percent)).toEqual([25, 25, 0, 25, 25]);
    expect(board.maxCount).toBe(1);
  });

  it('keeps the streak running up to today even when the range starts later', () => {
    const board = buildMoodBoard(DECEMBER, { ...CONTEXT, range: '30d', label: '' });
    expect(board.days).toBe(14);
    expect(board.streak).toBe(7);
  });

  it('reports an empty board when nothing matches', () => {
    const board = buildMoodBoard(DECEMBER, { ...CONTEXT, range: 'month', label: 'nope' });
    expect(board.days).toBe(0);
    expect(board.average).toBeNull();
    expect(board.averageText).toBe('—');
    expect(board.maxCount).toBe(0);
    expect(board.rows.every((row) => row.count === 0 && row.percent === 0)).toBe(true);
  });

  it('uses the calendar month, not today, for the month range', () => {
    const board = buildMoodBoard(DECEMBER, { ...CONTEXT, year: 2026, month: 10, range: 'month', label: '' });
    expect(board.days).toBe(0);
  });
});

describe('mood faces', () => {
  it('draws a line-style face that inherits the mood colour', () => {
    for (const score of [-2, -1, 0, 1, 2] as MoodScore[]) {
      const svg = moodFaceSvg(score);
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg).toContain('stroke="currentColor"');
      expect(svg).toContain('fill="none"');
      expect(svg).toContain('<circle cx="12" cy="12" r="9"/>');
    }
    const faces = new Set(([-2, -1, 0, 1, 2] as MoodScore[]).map((score) => moodFaceSvg(score)));
    expect(faces.size).toBe(5);
  });

  it('renders into a wrapper element', () => {
    const host = document.createElement('div');
    const face = renderMoodFace(host, 2, 'a-tl-board-face');
    expect(face.className).toBe('a-tl-board-face');
    expect(face.querySelector('svg')).not.toBeNull();
    expect(host.children).toHaveLength(1);
  });
});
