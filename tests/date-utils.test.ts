import { describe, expect, it } from 'vitest';
import {
  addDaysIso,
  daysBetween,
  daysInMonth,
  formatDateByPattern,
  formatIsoForDisplay,
  formatMonthTitle,
  fromIsoDate,
  isValidIsoDate,
  pad2,
  parseDateFromFileName,
  parseDateValue,
  relativeDayLabel,
  shiftMonth,
  toIsoDate,
  todayIso,
  weekdayIndex,
  weekdayName,
} from '../src/date-utils';

describe('date-utils: basic formatting', () => {
  it('pads single digit numbers', () => {
    expect(pad2(3)).toBe('03');
    expect(pad2(12)).toBe('12');
  });

  it('converts a Date to an ISO date using local time', () => {
    expect(toIsoDate(new Date(2026, 11, 19))).toBe('2026-12-19');
  });

  it('round-trips ISO dates through fromIsoDate', () => {
    const date = fromIsoDate('2026-02-28');
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(1);
    expect(date.getDate()).toBe(28);
  });

  it('todayIso accepts an injected clock', () => {
    expect(todayIso(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('date-utils: validation', () => {
  it('accepts real calendar dates', () => {
    expect(isValidIsoDate('2026-12-19')).toBe(true);
    expect(isValidIsoDate('2024-02-29')).toBe(true);
  });

  it('rejects impossible dates', () => {
    expect(isValidIsoDate('2026-02-29')).toBe(false);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('2026-00-10')).toBe(false);
    expect(isValidIsoDate('2026-04-31')).toBe(false);
  });

  it('rejects malformed strings', () => {
    expect(isValidIsoDate('2026-1-1')).toBe(false);
    expect(isValidIsoDate('not-a-date')).toBe(false);
    expect(isValidIsoDate('')).toBe(false);
  });

  it('knows the number of days per month', () => {
    expect(daysInMonth(2024, 1)).toBe(29);
    expect(daysInMonth(2026, 1)).toBe(28);
    expect(daysInMonth(2026, 11)).toBe(31);
  });
});

describe('date-utils: arithmetic', () => {
  it('adds days across month and year boundaries', () => {
    expect(addDaysIso('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysIso('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDaysIso('2024-03-01', -1)).toBe('2024-02-29');
    expect(addDaysIso('2026-12-19', 0)).toBe('2026-12-19');
  });

  it('computes the absolute number of days between two dates', () => {
    expect(daysBetween('2026-12-20', '2026-12-16')).toBe(4);
    expect(daysBetween('2026-12-16', '2026-12-20')).toBe(4);
    expect(daysBetween('2026-12-20', '2026-12-20')).toBe(0);
    expect(daysBetween('2025-12-20', '2026-12-20')).toBe(365);
  });

  it('shifts months forward and backward across years', () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
    expect(shiftMonth(2026, 5, -18)).toEqual({ year: 2024, month: 11 });
    expect(shiftMonth(2026, 5, 12)).toEqual({ year: 2027, month: 5 });
  });

  it('returns the weekday index (0 = Sunday)', () => {
    expect(weekdayIndex('2024-01-01')).toBe(1);
    expect(weekdayIndex('2023-12-31')).toBe(0);
    expect(weekdayIndex('2024-02-29')).toBe(4);
    expect(weekdayIndex('2026-12-19')).toBe(6);
  });
});

describe('date-utils: pattern formatting', () => {
  it('formats dates with the supported tokens', () => {
    const date = new Date(2026, 0, 5);
    expect(formatDateByPattern(date, 'YYYY-MM-DD')).toBe('2026-01-05');
    expect(formatDateByPattern(date, 'YY/M/D')).toBe('26/1/5');
    expect(formatDateByPattern(date, 'YYYY/MM/YYYY-MM-DD')).toBe('2026/01/2026-01-05');
  });

  it('leaves non-token text untouched', () => {
    const date = new Date(2026, 11, 19);
    expect(formatDateByPattern(date, '[Day] YYYY-MM-DD')).toBe('Day 2026-12-19');
    expect(formatDateByPattern(date, '[YYYY] MM-DD')).toBe('YYYY 12-19');
  });
});

describe('date-utils: filename parsing', () => {
  it('parses a plain ISO prefix', () => {
    expect(parseDateFromFileName('2026-12-19', 'YYYY-MM-DD')).toBe('2026-12-19');
    expect(parseDateFromFileName('2026-12-19 Friday notes', 'YYYY-MM-DD')).toBe('2026-12-19');
  });

  it('parses nested date formats', () => {
    expect(parseDateFromFileName('2026/12/2026-12-19', 'YYYY/MM/YYYY-MM-DD')).toBe('2026-12-19');
    expect(parseDateFromFileName('2026-12-19', 'YYYY/MM/YYYY-MM-DD')).toBeNull();
    expect(parseDateFromFileName('2026-12', 'YYYY/MM/YYYY-MM-DD')).toBeNull();
  });

  it('parses compact and short-year formats', () => {
    expect(parseDateFromFileName('20261219', 'YYYYMMDD')).toBe('2026-12-19');
    expect(parseDateFromFileName('19-12-26', 'DD-MM-YY')).toBe('2026-12-19');
    expect(parseDateFromFileName('2026-1-5', 'YYYY-M-D')).toBe('2026-01-05');
  });

  it('rejects invalid calendar dates in filenames', () => {
    expect(parseDateFromFileName('2026-02-30', 'YYYY-MM-DD')).toBeNull();
    expect(parseDateFromFileName('2026-13-01', 'YYYY-MM-DD')).toBeNull();
  });

  it('rejects names that do not start with the pattern', () => {
    expect(parseDateFromFileName('notes 2026-12-19', 'YYYY-MM-DD')).toBeNull();
    expect(parseDateFromFileName('2026-12-19', '')).toBeNull();
  });

  it('returns null when the pattern has no year token', () => {
    expect(parseDateFromFileName('12-19', 'MM-DD')).toBeNull();
  });
});

describe('date-utils: frontmatter date values', () => {
  it('parses Date instances', () => {
    expect(parseDateValue(new Date(2026, 11, 19))).toBe('2026-12-19');
    expect(parseDateValue(new Date('invalid'))).toBeNull();
  });

  it('parses timestamps and common string forms', () => {
    expect(parseDateValue(new Date(2026, 0, 1).getTime())).toBe('2026-01-01');
    expect(parseDateValue('2026-12-19')).toBe('2026-12-19');
    expect(parseDateValue('2026-12-19T08:30:00')).toBe('2026-12-19');
    expect(parseDateValue('2026/1/5')).toBe('2026-01-05');
    expect(parseDateValue('20261219')).toBe('2026-12-19');
  });

  it('returns null for unsupported values', () => {
    expect(parseDateValue('hello')).toBeNull();
    expect(parseDateValue('')).toBeNull();
    expect(parseDateValue(null)).toBeNull();
    expect(parseDateValue(undefined)).toBeNull();
    expect(parseDateValue({})).toBeNull();
    expect(parseDateValue('2026-02-30')).toBeNull();
  });
});

describe('date-utils: display helpers', () => {
  it('formats display dates per language', () => {
    expect(formatIsoForDisplay('2026-12-19', 'zh')).toBe('2026年12月19日');
    expect(formatIsoForDisplay('2026-12-19', 'en')).toBe('December 19, 2026');
  });

  it('names weekdays per language', () => {
    expect(weekdayName('2026-12-19', 'zh')).toBe('周六');
    expect(weekdayName('2026-12-19', 'en')).toBe('Sat');
  });

  it('formats month titles per language', () => {
    expect(formatMonthTitle(2026, 11, 'zh')).toBe('2026年12月');
    expect(formatMonthTitle(2026, 0, 'en')).toBe('January 2026');
  });

  it('labels nearby days relatively', () => {
    expect(relativeDayLabel('2026-12-19', '2026-12-19', 'zh')).toBe('今天');
    expect(relativeDayLabel('2026-12-18', '2026-12-19', 'zh')).toBe('昨天');
    expect(relativeDayLabel('2026-12-20', '2026-12-19', 'zh')).toBe('明天');
    expect(relativeDayLabel('2026-12-10', '2026-12-19', 'zh')).toBeNull();
    expect(relativeDayLabel('2026-12-19', '2026-12-19', 'en')).toBe('Today');
    expect(relativeDayLabel('2026-12-18', '2026-12-19', 'en')).toBe('Yesterday');
  });

  it('handles month boundaries for relative labels', () => {
    expect(relativeDayLabel('2026-11-30', '2026-12-01', 'zh')).toBe('昨天');
    expect(relativeDayLabel('2027-01-01', '2026-12-31', 'zh')).toBe('明天');
  });
});
