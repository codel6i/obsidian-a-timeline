import type { MoodRecord } from './types';
import { parseMoodMetadata, serializeMoodMetadata } from './mood';

export function moodsToJson(records: Record<string, MoodRecord>): string {
  return serializeMoodMetadata(records, new Date().toISOString());
}

function csvEscape(value: string): string {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function moodsToCsv(records: Record<string, MoodRecord>): string {
  const lines = ['date,score,labels,note,recordedAt,updatedAt'];
  for (const date of Object.keys(records).sort()) {
    const record = records[date];
    lines.push(
      [
        date,
        String(record.score),
        record.labels.join('|'),
        record.note ?? '',
        record.recordedAt,
        record.updatedAt,
      ]
        .map(csvEscape)
        .join(','),
    );
  }
  return `${lines.join('\n')}\n`;
}

export type MoodImportResult =
  | { ok: true; records: Record<string, MoodRecord> }
  | { ok: false; error: string };

/** Parse an exported JSON backup (metadata object or flat date->record map). */
export function parseMoodImport(text: string): MoodImportResult {
  if (!text || !text.trim()) return { ok: false, error: 'empty' };
  try {
    JSON.parse(text);
  } catch {
    return { ok: false, error: 'invalid-json' };
  }
  const metadata = parseMoodMetadata(text);
  if (Object.keys(metadata.moods).length === 0) return { ok: false, error: 'no-records' };
  return { ok: true, records: metadata.moods };
}
