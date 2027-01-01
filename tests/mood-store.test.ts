import { describe, expect, it } from 'vitest';
import {
  MOOD_OPTIONS,
  MoodStore,
  emptyMoodMetadata,
  isMoodScore,
  moodColor,
  moodOption,
  normalizeHexColor,
  normalizeMoodColors,
  normalizeMoodRecord,
  parseMoodMetadata,
  serializeMoodMetadata,
  type MoodStoragePort,
} from '../src/mood';
import type { MoodRecord, MoodScore } from '../src/types';

class MemoryPort implements MoodStoragePort {
  data: string | null = null;
  writes = 0;
  reads = 0;
  async read(): Promise<string | null> {
    this.reads += 1;
    return this.data;
  }
  async write(text: string): Promise<void> {
    this.writes += 1;
    this.data = text;
  }
}

function clock() {
  let tick = 0;
  return () => new Date(Date.UTC(2026, 0, 1, 0, 0, tick++)).toISOString();
}

describe('mood helpers', () => {
  it('exposes five ordered mood options with colors', () => {
    expect(MOOD_OPTIONS.map((o) => o.score)).toEqual([-2, -1, 0, 1, 2]);
    expect(new Set(MOOD_OPTIONS.map((o) => o.color)).size).toBe(5);
    for (const option of MOOD_OPTIONS) expect(option.color).toMatch(/^#/);
  });

  it('accepts user-configured mood colours (with normalisation)', () => {
    expect(moodColor(2, { 2: '#123456' })).toBe('#123456');
    expect(moodColor(2)).toBe('#d9534f');
    expect(moodColor(2, { 2: 'not-a-colour' })).toBe('#d9534f');
    expect(normalizeHexColor(' #ABC ')).toBe('#aabbcc');
    expect(normalizeHexColor('#00ff00')).toBe('#00ff00');
    expect(normalizeHexColor('red')).toBeNull();
    expect(normalizeHexColor('')).toBeNull();
    expect(normalizeHexColor(null)).toBeNull();
    expect(normalizeMoodColors({ 2: '#123456' })).toEqual({
      '-2': '#2e9d5b',
      '-1': '#7cb342',
      '0': '#9aa0a6',
      '1': '#e8913a',
      '2': '#123456',
    });
    expect(normalizeMoodColors(null)[2]).toBe('#d9534f');
  });

  it('validates mood scores', () => {
    for (const score of [-2, -1, 0, 1, 2]) expect(isMoodScore(score)).toBe(true);
    expect(isMoodScore(3)).toBe(false);
    expect(isMoodScore('1')).toBe(false);
    expect(isMoodScore(null)).toBe(false);
    expect(isMoodScore(0.5)).toBe(false);
  });

  it('looks up colors and options', () => {
    expect(moodColor(2)).toBe(moodOption(2).color);
    expect(moodOption(-2).emoji).toBe('😞');
  });

  it('normalizes a mood record and drops bad fields', () => {
    const record = normalizeMoodRecord(
      { score: 1, labels: ['a', 'A', ' b ', 5], note: '  hi  ', recordedAt: 'r', updatedAt: 'u' },
      'fallback',
    );
    expect(record).toEqual({ score: 1, labels: ['a', 'b'], note: 'hi', recordedAt: 'r', updatedAt: 'u' });
  });

  it('fills missing timestamps from the fallback', () => {
    const record = normalizeMoodRecord({ score: 0 }, '2026-01-01T00:00:00.000Z');
    expect(record?.recordedAt).toBe('2026-01-01T00:00:00.000Z');
    expect(record?.updatedAt).toBe('2026-01-01T00:00:00.000Z');
  });

  it('rejects records without a valid score', () => {
    expect(normalizeMoodRecord({ score: 9 }, 't')).toBeNull();
    expect(normalizeMoodRecord(null, 't')).toBeNull();
    expect(normalizeMoodRecord('x', 't')).toBeNull();
  });

  it('truncates very long notes', () => {
    const record = normalizeMoodRecord({ score: 0, note: 'x'.repeat(800) }, 't');
    expect(record?.note.length).toBe(500);
  });

  it('caps labels at 20', () => {
    const labels = Array.from({ length: 30 }, (_, i) => 'l' + i);
    const record = normalizeMoodRecord({ score: 0, labels }, 't');
    expect(record?.labels).toHaveLength(20);
  });
});

describe('mood metadata parsing', () => {
  it('returns empty metadata for null/garbage input', () => {
    expect(parseMoodMetadata(null)).toEqual(emptyMoodMetadata());
    expect(parseMoodMetadata('not json')).toEqual(emptyMoodMetadata());
    expect(parseMoodMetadata('[]')).toEqual(emptyMoodMetadata());
    expect(parseMoodMetadata('{"moods": "nope"}')).toEqual(emptyMoodMetadata());
  });

  it('parses the nested metadata shape', () => {
    const parsed = parseMoodMetadata(
      JSON.stringify({ version: 1, updatedAt: 'now', moods: { '2026-01-02': { score: 2, labels: ['happy'] } } }),
    );
    expect(parsed.updatedAt).toBe('now');
    expect(parsed.moods['2026-01-02'].score).toBe(2);
    expect(parsed.moods['2026-01-02'].labels).toEqual(['happy']);
  });

  it('accepts a legacy flat date map', () => {
    const parsed = parseMoodMetadata(JSON.stringify({ '2026-01-02': { score: -1 } }));
    expect(Object.keys(parsed.moods)).toEqual(['2026-01-02']);
  });

  it('skips invalid dates and invalid records', () => {
    const parsed = parseMoodMetadata(
      JSON.stringify({
        moods: {
          '2026-01-02': { score: 1 },
          'bad-date': { score: 1 },
          '2026-01-03': { score: 100 },
        },
      }),
    );
    expect(Object.keys(parsed.moods)).toEqual(['2026-01-02']);
  });

  it('serializes with sorted dates and a trailing newline', () => {
    const records: Record<string, MoodRecord> = {
      '2026-02-01': { score: 1, labels: [], note: '', recordedAt: 'r', updatedAt: 'u' },
      '2026-01-01': { score: 0, labels: [], note: '', recordedAt: 'r', updatedAt: 'u' },
    };
    const text = serializeMoodMetadata(records, 'now');
    expect(text.endsWith('\n')).toBe(true);
    expect(text.indexOf('2026-01-01')).toBeLessThan(text.indexOf('2026-02-01'));
    expect(JSON.parse(text).version).toBe(1);
  });
});

describe('MoodStore', () => {
  it('loads empty when the port has no data', async () => {
    const port = new MemoryPort();
    const store = new MoodStore(port, clock());
    await store.load();
    expect(store.isLoaded).toBe(true);
    expect(store.count()).toBe(0);
    expect(store.getScore('2026-01-01')).toBeUndefined();
  });

  it('loads existing records from the port', async () => {
    const port = new MemoryPort();
    port.data = serializeMoodMetadata(
      { '2026-01-01': { score: 2, labels: [], note: '', recordedAt: 'r', updatedAt: 'u' } },
      'u',
    );
    const store = new MoodStore(port, clock());
    await store.load();
    expect(store.getScore('2026-01-01')).toBe(2);
  });

  it('survives a corrupt metadata file', async () => {
    const port = new MemoryPort();
    port.data = '{ broken';
    const store = new MoodStore(port, clock());
    await store.load();
    expect(store.count()).toBe(0);
  });

  it('saves a record and persists JSON', async () => {
    const port = new MemoryPort();
    const store = new MoodStore(port, clock());
    await store.load();
    const record = await store.setRecord('2026-01-01', { score: 1, labels: ['walk'], note: ' nice ' });
    expect(record.score).toBe(1);
    expect(record.labels).toEqual(['walk']);
    expect(record.note).toBe('nice');
    expect(port.writes).toBe(1);
    const written = JSON.parse(port.data ?? '{}');
    expect(written.moods['2026-01-01'].score).toBe(1);
  });

  it('keeps recordedAt and bumps updatedAt when editing', async () => {
    const port = new MemoryPort();
    const store = new MoodStore(port, clock());
    await store.load();
    const first = await store.setRecord('2026-01-01', { score: 1 });
    const second = await store.setRecord('2026-01-01', { score: 2 });
    expect(second.recordedAt).toBe(first.recordedAt);
    expect(second.updatedAt > first.updatedAt).toBe(true);
  });

  it('rejects invalid dates and scores', async () => {
    const store = new MoodStore(new MemoryPort(), clock());
    await store.load();
    await expect(store.setRecord('bad', { score: 1 })).rejects.toThrow();
    await expect(store.setRecord('2026-01-01', { score: 7 as MoodScore })).rejects.toThrow();
  });

  it('removes records and persists', async () => {
    const port = new MemoryPort();
    const store = new MoodStore(port, clock());
    await store.load();
    await store.setRecord('2026-01-01', { score: 1 });
    expect(await store.removeRecord('2026-01-01')).toBe(true);
    expect(await store.removeRecord('2026-01-01')).toBe(false);
    expect(store.count()).toBe(0);
    expect(JSON.parse(port.data ?? '{}').moods).toEqual({});
  });

  it('returns defensive copies from exportRecords', async () => {
    const store = new MoodStore(new MemoryPort(), clock());
    await store.load();
    await store.setRecord('2026-01-01', { score: 1, labels: ['x'] });
    const exported = store.exportRecords();
    exported['2026-01-01'].score = 2;
    exported['2026-01-01'].labels.push('y');
    expect(store.getRecord('2026-01-01')?.score).toBe(1);
    expect(store.getRecord('2026-01-01')?.labels).toEqual(['x']);
  });

  it('notifies subscribers on load and writes', async () => {
    let calls = 0;
    const store = new MoodStore(new MemoryPort(), clock());
    store.onChange(() => {
      calls += 1;
    });
    await store.load();
    await store.setRecord('2026-01-01', { score: 0 });
    expect(calls).toBe(2);
  });

  it('imports in merge mode: adds missing, updates only newer', async () => {
    const port = new MemoryPort();
    const store = new MoodStore(port, clock());
    await store.load();
    await store.setRecord('2026-01-01', { score: 1 });

    const older: MoodRecord = { score: -2, labels: [], note: '', recordedAt: '2000-01-01', updatedAt: '2000-01-01' };
    const newer: MoodRecord = { score: 2, labels: ['great'], note: '', recordedAt: '2000-01-01', updatedAt: '2999-01-01' };
    const summary = await store.importRecords(
      { '2026-01-01': older, '2026-01-02': newer, 'not-a-date': newer },
      'merge',
    );
    expect(summary).toEqual({ imported: 1, added: 1, updated: 0 });
    expect(store.getScore('2026-01-01')).toBe(1);
    expect(store.getScore('2026-01-02')).toBe(2);

    const second = await store.importRecords({ '2026-01-01': newer }, 'merge');
    expect(second).toEqual({ imported: 1, added: 0, updated: 1 });
    expect(store.getScore('2026-01-01')).toBe(2);
  });

  it('imports in replace mode', async () => {
    const store = new MoodStore(new MemoryPort(), clock());
    await store.load();
    await store.setRecord('2026-01-01', { score: 1 });
    const replacement: MoodRecord = { score: -1, labels: [], note: '', recordedAt: 'r', updatedAt: 'u' };
    const summary = await store.importRecords({ '2026-01-01': replacement, '2026-02-02': replacement }, 'replace');
    expect(summary.added).toBe(1);
    expect(summary.updated).toBe(1);
    expect(store.count()).toBe(2);
    expect(store.getScore('2026-01-01')).toBe(-1);
  });

  it('serializes concurrent writes in order', async () => {
    const port = new MemoryPort();
    const store = new MoodStore(port, clock());
    await store.load();
    await Promise.all([
      store.setRecord('2026-01-01', { score: 1 }),
      store.setRecord('2026-01-02', { score: 2 }),
    ]);
    await store.flush();
    const parsed = JSON.parse(port.data ?? '{}');
    expect(parsed.moods['2026-01-01'].score).toBe(1);
    expect(parsed.moods['2026-01-02'].score).toBe(2);
  });
});
