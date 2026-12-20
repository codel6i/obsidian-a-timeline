import type { ResolvedLanguage } from './types';

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const ZH_WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function fromIsoDate(iso: string): Date {
  const parts = iso.split('-').map((n) => parseInt(n, 10));
  const year = Number.isFinite(parts[0]) ? parts[0] : 1970;
  const month = Number.isFinite(parts[1]) ? parts[1] : 1;
  const day = Number.isFinite(parts[2]) ? parts[2] : 1;
  return new Date(year, month - 1, day);
}

/** Month argument is 0-based. */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function isValidIsoDate(value: string): boolean {
  const match = ISO_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > daysInMonth(year, month - 1)) return false;
  return true;
}

export function todayIso(now: Date = new Date()): string {
  return toIsoDate(now);
}

export function addDaysIso(iso: string, days: number): string {
  const date = fromIsoDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** Absolute number of days between two ISO date keys. */
export function daysBetween(a: string, b: string): number {
  const toUtc = (iso: string): number =>
    Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
  return Math.round(Math.abs(toUtc(a) - toUtc(b)) / 86400000);
}

/** Month argument is 0-based, returned month is 0-based. */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + month + delta;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
}

/** 0 = Sunday ... 6 = Saturday. */
export function weekdayIndex(iso: string): number {
  return fromIsoDate(iso).getDay();
}

interface PatternPart {
  token?: string;
  text: string;
}

const TOKENS = ['YYYY', 'YY', 'MM', 'M', 'DD', 'D'];

/** Split a moment-style date pattern into tokens and literal text. [text] is literal. */
function tokenizePattern(pattern: string): PatternPart[] {
  const parts: PatternPart[] = [];
  let literal = '';
  let index = 0;
  while (index < pattern.length) {
    const char = pattern[index];
    if (char === '[') {
      const close = pattern.indexOf(']', index + 1);
      if (close > index) {
        literal += pattern.slice(index + 1, close);
        index = close + 1;
        continue;
      }
    }
    const token = TOKENS.find((candidate) => pattern.startsWith(candidate, index));
    if (token) {
      if (literal) {
        parts.push({ text: literal });
        literal = '';
      }
      parts.push({ token, text: token });
      index += token.length;
      continue;
    }
    literal += char;
    index += 1;
  }
  if (literal) parts.push({ text: literal });
  return parts;
}

export function formatDateByPattern(date: Date, pattern: string): string {
  return tokenizePattern(pattern)
    .map((part) => {
      switch (part.token) {
        case 'YYYY':
          return String(date.getFullYear());
        case 'YY':
          return pad2(date.getFullYear() % 100);
        case 'MM':
          return pad2(date.getMonth() + 1);
        case 'M':
          return String(date.getMonth() + 1);
        case 'DD':
          return pad2(date.getDate());
        case 'D':
          return String(date.getDate());
        default:
          return part.text;
      }
    })
    .join('');
}

const TOKEN_REGEX_SRC: Record<string, string> = {
  YYYY: '(\\d{4})',
  YY: '(\\d{2})',
  MM: '(\\d{2})',
  M: '(\\d{1,2})',
  DD: '(\\d{2})',
  D: '(\\d{1,2})',
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parse a date from the start of a name (usually a file basename or the path
 * relative to the daily folder) according to the configured pattern.
 * The pattern must contain a year, month and day token.
 */
export function parseDateFromFileName(name: string, pattern: string): string | null {
  if (!pattern) return null;
  const parts = tokenizePattern(pattern);
  const tokens: string[] = [];
  let source = '^';
  for (const part of parts) {
    if (part.token) {
      source += TOKEN_REGEX_SRC[part.token];
      tokens.push(part.token);
    } else {
      source += escapeRegExp(part.text);
    }
  }
  const result = new RegExp(source).exec(name);
  if (!result) return null;
  let year = 0;
  let month = 0;
  let day = 0;
  tokens.forEach((token, index) => {
    const value = parseInt(result[index + 1], 10);
    if (token === 'YYYY') year = value;
    else if (token === 'YY') year = 2000 + value;
    else if (token === 'MM' || token === 'M') month = value;
    else if (token === 'DD' || token === 'D') day = value;
  });
  if (!year || !month || !day) return null;
  const iso = `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`;
  return isValidIsoDate(iso) ? iso : null;
}

/** Accepts Date, timestamp and common date strings (frontmatter values). */
export function parseDateValue(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : toIsoDate(value);
  }
  if (typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : toIsoDate(date);
  }
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw) return null;
  let match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/.exec(raw);
  if (!match) match = /^(\d{4})(\d{2})(\d{2})$/.exec(raw);
  if (!match) return null;
  const iso = `${match[1]}-${pad2(Number(match[2]))}-${pad2(Number(match[3]))}`;
  return isValidIsoDate(iso) ? iso : null;
}

export function formatIsoForDisplay(iso: string, lang: ResolvedLanguage): string {
  const date = fromIsoDate(iso);
  if (lang === 'zh') {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  }
  return `${EN_MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function weekdayName(iso: string, lang: ResolvedLanguage): string {
  const index = weekdayIndex(iso);
  return lang === 'zh' ? ZH_WEEKDAYS[index] : EN_WEEKDAYS[index];
}

export function formatMonthTitle(year: number, month: number, lang: ResolvedLanguage): string {
  if (lang === 'zh') return `${year}年${month + 1}月`;
  return `${EN_MONTHS[month]} ${year}`;
}

/** "今天" / "昨天" / "明天" style label, or null when not nearby. */
export function relativeDayLabel(
  iso: string,
  today: string,
  lang: ResolvedLanguage,
): string | null {
  if (!isValidIsoDate(iso) || !isValidIsoDate(today)) return null;
  const diff = Math.round(
    (Date.UTC(
      Number(iso.slice(0, 4)),
      Number(iso.slice(5, 7)) - 1,
      Number(iso.slice(8, 10)),
    ) -
      Date.UTC(
        Number(today.slice(0, 4)),
        Number(today.slice(5, 7)) - 1,
        Number(today.slice(8, 10)),
      )) /
      86400000,
  );
  if (lang === 'zh') {
    if (diff === 0) return '今天';
    if (diff === -1) return '昨天';
    if (diff === 1) return '明天';
    return null;
  }
  if (diff === 0) return 'Today';
  if (diff === -1) return 'Yesterday';
  if (diff === 1) return 'Tomorrow';
  return null;
}
