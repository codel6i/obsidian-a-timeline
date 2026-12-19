import { describe, expect, it } from 'vitest';
import { moodsToCsv, moodsToJson, parseMoodImport } from '../src/mood-export';
import type { MoodRecord } from '../src/types';

const sample: Record<string, MoodRecord> = {
  '2026-01-02': { score: 2, labels: ['happy', 'walk'], note: 'great, "really"', recordedAt: 'r2', updatedAt: 'u2' },
  '2026-01-01': { score: -1, labels: [], note: '', recordedAt: 'r1', updatedAt: 'u1' },
};

describe('moodsToJson', () => {
  it('produces valid metadata JSON sorted by date', () => {
    const text = moodsToJson(sample);
    const parsed = JSON.parse(text);
    expect(parsed.version).toBe(1);
    expect(Object.keys(parsed.moods)).toEqual(['2026-01-01', '2026-01-02']);
    expect(parsed.moods['2026-01-02'].score).toBe(2);
    expect(typeof parsed.updatedAt).toBe('string');
  });
});

describe('moodsToCsv', () => {
  it('writes a header and one row per record', () => {
    const lines = moodsToCsv(sample).trim().split('\n');
    expect(lines[0]).toBe('date,score,labels,note,recordedAt,updatedAt');
    expect(lines).toHaveLength(3);
    expect(lines[1].startsWith('2026-01-01,-1,')).toBe(true);
  });

  it('escapes quotes, commas and newlines', () => {
    const csv = moodsToCsv({ '2026-01-02': sample['2026-01-02'] });
    expect(csv).toContain('happy|walk');
    expect(csv).toContain('"great, ""really"""');
  });

  it('handles an empty map', () => {
    expect(moodsToCsv({})).toBe('date,score,labels,note,recordedAt,updatedAt\n');
  });
});

describe('parseMoodImport', () => {
  it('rejects empty input', () => {
    expect(parseMoodImport('')).toEqual({ ok: false, error: 'empty' });
    expect(parseMoodImport('   ')).toEqual({ ok: false, error: 'empty' });
  });

  it('rejects invalid JSON', () => {
    expect(parseMoodImport('{ broken')).toEqual({ ok: false, error: 'invalid-json' });
  });

  it('rejects JSON without records', () => {
    expect(parseMoodImport('{"moods": {}}')).toEqual({ ok: false, error: 'no-records' });
    expect(parseMoodImport('{"hello": "world"}')).toEqual({ ok: false, error: 'no-records' });
  });

  it('accepts an exported metadata backup', () => {
    const result = parseMoodImport(moodsToJson(sample));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(Object.keys(result.records)).toEqual(['2026-01-01', '2026-01-02']);
    }
  });

  it('accepts a flat date map', () => {
    const result = parseMoodImport(JSON.stringify({ '2026-05-05': { score: 1 } }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.records['2026-05-05'].score).toBe(1);
  });
});
