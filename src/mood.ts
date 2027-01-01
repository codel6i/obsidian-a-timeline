import type { MoodMetadata, MoodRecord, MoodScore } from './types';
import { isValidIsoDate } from './date-utils';

export interface MoodOption {
  score: MoodScore;
  labelKey: string;
  color: string;
  emoji: string;
}

/** Default colour per mood level: green (awful) → red (great). Users can override in settings. */
export const DEFAULT_MOOD_COLORS: Record<MoodScore, string> = {
  [-2]: '#2e9d5b',
  [-1]: '#7cb342',
  [0]: '#9aa0a6',
  [1]: '#e8913a',
  [2]: '#d9534f',
};

export const MOOD_OPTIONS: readonly MoodOption[] = [
  { score: -2, labelKey: 'mood.awful', color: DEFAULT_MOOD_COLORS[-2], emoji: '😞' },
  { score: -1, labelKey: 'mood.bad', color: DEFAULT_MOOD_COLORS[-1], emoji: '😕' },
  { score: 0, labelKey: 'mood.neutral', color: DEFAULT_MOOD_COLORS[0], emoji: '😐' },
  { score: 1, labelKey: 'mood.good', color: DEFAULT_MOOD_COLORS[1], emoji: '🙂' },
  { score: 2, labelKey: 'mood.great', color: DEFAULT_MOOD_COLORS[2], emoji: '😄' },
];

const HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Normalise `#rgb` / `#rrggbb` to lower-case `#rrggbb`; null when the value is not a hex colour. */
export function normalizeHexColor(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!HEX_COLOR_RE.test(trimmed)) return null;
  let hex = trimmed.slice(1).toLowerCase();
  if (hex.length === 3) hex = hex.split('').map((char) => char + char).join('');
  return '#' + hex;
}

/** Fill a (possibly partial / invalid) colour map with the defaults. */
export function normalizeMoodColors(raw: unknown): Record<MoodScore, string> {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const result: Record<MoodScore, string> = { ...DEFAULT_MOOD_COLORS };
  for (const option of MOOD_OPTIONS) {
    const value = normalizeHexColor(source[String(option.score)]);
    if (value) result[option.score] = value;
  }
  return result;
}

export function isMoodScore(value: unknown): value is MoodScore {
  return value === -2 || value === -1 || value === 0 || value === 1 || value === 2;
}

/** Colour for a mood level, preferring the user's configured map and falling back to the defaults. */
export function moodColor(score: MoodScore, colors?: Partial<Record<MoodScore, string>> | null): string {
  const custom = colors ? normalizeHexColor(colors[score]) : null;
  return custom ?? DEFAULT_MOOD_COLORS[score] ?? '#9aa0a6';
}

export function moodOption(score: MoodScore): MoodOption {
  return MOOD_OPTIONS.find((option) => option.score === score) ?? MOOD_OPTIONS[2];
}

function normalizeLabels(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const label = item.trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(label);
    if (result.length >= 20) break;
  }
  return result;
}

export function normalizeMoodRecord(raw: unknown, fallbackTime: string = ''): MoodRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  if (!isMoodScore(record.score)) return null;
  const recordedAt =
    typeof record.recordedAt === 'string' && record.recordedAt.trim()
      ? record.recordedAt
      : fallbackTime;
  const updatedAt =
    typeof record.updatedAt === 'string' && record.updatedAt.trim()
      ? record.updatedAt
      : recordedAt;
  return {
    score: record.score,
    labels: normalizeLabels(record.labels),
    note: typeof record.note === 'string' ? record.note.trim().slice(0, 500) : '',
    recordedAt,
    updatedAt,
  };
}

export function emptyMoodMetadata(): MoodMetadata {
  return { version: 1, updatedAt: '', moods: {} };
}

export function parseMoodMetadata(text: string | null): MoodMetadata {
  if (!text) return emptyMoodMetadata();
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return emptyMoodMetadata();
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyMoodMetadata();
  const source = raw as Record<string, unknown>;
  const hasNestedMoods =
    source.moods && typeof source.moods === 'object' && !Array.isArray(source.moods);
  const candidate = hasNestedMoods
    ? (source.moods as Record<string, unknown>)
    : Object.keys(source).some((key) => isValidIsoDate(key))
      ? source
      : null;
  if (!candidate) return emptyMoodMetadata();
  const moods: Record<string, MoodRecord> = {};
  for (const [date, value] of Object.entries(candidate)) {
    if (!isValidIsoDate(date)) continue;
    const record = normalizeMoodRecord(value);
    if (record) moods[date] = record;
  }
  return {
    version: 1,
    updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : '',
    moods,
  };
}

export function serializeMoodMetadata(
  records: Record<string, MoodRecord>,
  updatedAt: string,
): string {
  const sorted: Record<string, MoodRecord> = {};
  for (const date of Object.keys(records).sort()) sorted[date] = records[date];
  return `${JSON.stringify({ version: 1, updatedAt, moods: sorted }, null, 2)}\n`;
}

export interface MoodStoragePort {
  read(): Promise<string | null>;
  write(text: string): Promise<void>;
}

export interface MoodInput {
  score: MoodScore;
  labels?: string[];
  note?: string;
}

export interface MoodImportSummary {
  imported: number;
  added: number;
  updated: number;
}

export class MoodStore {
  private records: Record<string, MoodRecord> = {};
  private loaded = false;
  private readonly listeners = new Set<() => void>();
  private pendingWrite: Promise<void> = Promise.resolve();

  constructor(
    private readonly port: MoodStoragePort,
    private readonly now: () => string = () => new Date().toISOString(),
  ) {}

  get isLoaded(): boolean {
    return this.loaded;
  }

  async load(): Promise<void> {
    const raw = await this.port.read();
    this.records = parseMoodMetadata(raw).moods;
    this.loaded = true;
    this.notify();
  }

  getRecord(date: string): MoodRecord | undefined {
    return this.records[date];
  }

  getScore(date: string): MoodScore | undefined {
    return this.records[date]?.score;
  }

  exportRecords(): Record<string, MoodRecord> {
    const copy: Record<string, MoodRecord> = {};
    for (const [date, record] of Object.entries(this.records)) {
      copy[date] = { ...record, labels: [...record.labels] };
    }
    return copy;
  }

  count(): number {
    return Object.keys(this.records).length;
  }

  async setRecord(date: string, input: MoodInput): Promise<MoodRecord> {
    if (!isValidIsoDate(date)) throw new Error(`Invalid date: ${date}`);
    if (!isMoodScore(input.score)) throw new Error('Invalid mood score');
    const now = this.now();
    const existing = this.records[date];
    const record: MoodRecord = {
      score: input.score,
      labels: normalizeLabels(input.labels ?? existing?.labels ?? []),
      note: (input.note ?? existing?.note ?? '').trim().slice(0, 500),
      recordedAt: existing?.recordedAt ?? now,
      updatedAt: now,
    };
    this.records = { ...this.records, [date]: record };
    await this.persist();
    this.notify();
    return record;
  }

  async removeRecord(date: string): Promise<boolean> {
    if (!this.records[date]) return false;
    const next = { ...this.records };
    delete next[date];
    this.records = next;
    await this.persist();
    this.notify();
    return true;
  }

  /**
   * Merge imported records into the store. "merge" skips records that are not
   * newer than the local one; "replace" swaps the whole map.
   */
  async importRecords(
    input: Record<string, MoodRecord>,
    mode: 'merge' | 'replace' = 'merge',
  ): Promise<MoodImportSummary> {
    const now = this.now();
    const clean: Record<string, MoodRecord> = {};
    for (const [date, raw] of Object.entries(input)) {
      if (!isValidIsoDate(date)) continue;
      const record = normalizeMoodRecord(raw, now);
      if (record) clean[date] = record;
    }
    let added = 0;
    let updated = 0;
    if (mode === 'replace') {
      for (const date of Object.keys(clean)) {
        if (this.records[date]) updated += 1;
        else added += 1;
      }
      this.records = clean;
    } else {
      for (const [date, record] of Object.entries(clean)) {
        const existing = this.records[date];
        if (!existing) {
          this.records = { ...this.records, [date]: record };
          added += 1;
        } else if (record.updatedAt > existing.updatedAt) {
          this.records = { ...this.records, [date]: record };
          updated += 1;
        }
      }
    }
    const imported = added + updated;
    if (imported > 0 || mode === 'replace') {
      await this.persist();
      this.notify();
    }
    return { imported, added, updated };
  }

  onChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async flush(): Promise<void> {
    await this.pendingWrite.catch(() => undefined);
  }

  private async persist(): Promise<void> {
    const payload = serializeMoodMetadata(this.records, this.now());
    const run = this.pendingWrite.catch(() => undefined).then(() => this.port.write(payload));
    this.pendingWrite = run;
    await run;
  }

  private notify(): void {
    for (const listener of [...this.listeners]) listener();
  }
}
