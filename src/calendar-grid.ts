import { addDaysIso, daysInMonth, pad2, weekdayIndex } from './date-utils';
import type { ResolvedLanguage, WeekStart } from './types';

export interface CalendarCell {
  date: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
}

/**
 * Build the month grid. Returns whole weeks only (4-6 rows of 7 cells).
 * Month is 0-based.
 */
export function buildMonthGrid(
  year: number,
  month: number,
  weekStart: WeekStart,
  today: string,
): CalendarCell[] {
  const firstIso = `${year}-${pad2(month + 1)}-01`;
  const firstWeekday = weekdayIndex(firstIso);
  const offset = weekStart === 'monday' ? (firstWeekday + 6) % 7 : firstWeekday;
  const total = daysInMonth(year, month);
  const cellCount = Math.ceil((offset + total) / 7) * 7;
  const startIso = addDaysIso(firstIso, -offset);
  const monthKey = `${year}-${pad2(month + 1)}`;
  const cells: CalendarCell[] = [];
  for (let i = 0; i < cellCount; i += 1) {
    const date = addDaysIso(startIso, i);
    cells.push({
      date,
      day: Number(date.slice(8, 10)),
      inMonth: date.slice(0, 7) === monthKey,
      isToday: date === today,
    });
  }
  return cells;
}

export function weekdayHeaders(weekStart: WeekStart, lang: ResolvedLanguage): string[] {
  const zh = ['日', '一', '二', '三', '四', '五', '六'];
  const en = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const order = weekStart === 'monday' ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
  return order.map((index) => (lang === 'zh' ? `周${zh[index]}` : en[index]));
}
