import { describe, expect, it } from 'vitest';
import { buildMonthGrid, weekdayHeaders } from '../src/calendar-grid';
import { addDaysIso } from '../src/date-utils';

describe('calendar-grid: month layout', () => {
  it('returns whole weeks of cells', () => {
    const cells = buildMonthGrid(2026, 11, 'monday', '2026-12-19');
    expect(cells.length % 7).toBe(0);
    expect(cells.length).toBeGreaterThanOrEqual(28);
    expect(cells.length).toBeLessThanOrEqual(42);
  });

  it('starts the week on Monday when configured', () => {
    // Dec 1 2026 is a Tuesday, so the grid starts on Monday Nov 30.
    const cells = buildMonthGrid(2026, 11, 'monday', '2026-12-19');
    expect(cells[0].date).toBe('2026-11-30');
    expect(cells[0].inMonth).toBe(false);
    expect(cells[1].date).toBe('2026-12-01');
    expect(cells[1].inMonth).toBe(true);
  });

  it('starts the week on Sunday when configured', () => {
    const cells = buildMonthGrid(2026, 11, 'sunday', '2026-12-19');
    expect(cells[0].date).toBe('2026-11-29');
    expect(cells[2].date).toBe('2026-12-01');
  });

  it('contains every day of the month exactly once', () => {
    const cells = buildMonthGrid(2026, 11, 'monday', '2026-12-19');
    const inMonth = cells.filter((cell) => cell.inMonth).map((cell) => cell.date);
    expect(inMonth.length).toBe(31);
    expect(inMonth[0]).toBe('2026-12-01');
    expect(inMonth[inMonth.length - 1]).toBe('2026-12-31');
  });

  it('keeps dates consecutive across the grid', () => {
    const cells = buildMonthGrid(2026, 1, 'monday', '2026-02-01');
    for (let i = 1; i < cells.length; i += 1) {
      expect(cells[i].date).toBe(addDaysIso(cells[i - 1].date, 1));
      expect(cells[i].day).toBe(Number(cells[i].date.slice(8, 10)));
    }
  });

  it('uses 4 rows for a February starting on Sunday', () => {
    const cells = buildMonthGrid(2026, 1, 'sunday', '2026-02-01');
    expect(cells.length).toBe(28);
  });

  it('uses 5 rows for a February starting on Monday-start calendars', () => {
    // Feb 1 2026 is Sunday => 6 leading days + 28 = 34 => 5 rows.
    const cells = buildMonthGrid(2026, 1, 'monday', '2026-02-01');
    expect(cells.length).toBe(35);
    expect(cells[0].date).toBe('2026-01-26');
  });

  it('marks today only once', () => {
    const cells = buildMonthGrid(2026, 11, 'monday', '2026-12-19');
    const todayCells = cells.filter((cell) => cell.isToday);
    expect(todayCells.length).toBe(1);
    expect(todayCells[0].date).toBe('2026-12-19');
  });

  it('marks no cell as today when today is outside the grid', () => {
    const cells = buildMonthGrid(2026, 0, 'monday', '2026-12-19');
    expect(cells.every((cell) => !cell.isToday)).toBe(true);
  });

  it('crosses the year boundary', () => {
    const cells = buildMonthGrid(2027, 0, 'monday', '2027-01-01');
    expect(cells[0].date).toBe('2026-12-28');
    expect(cells.length).toBe(35);
    expect(cells[cells.length - 1].date).toBe('2027-01-31');
  });
});

describe('calendar-grid: weekday headers', () => {
  it('orders Chinese weekdays from Monday', () => {
    expect(weekdayHeaders('monday', 'zh')).toEqual(['周一', '周二', '周三', '周四', '周五', '周六', '周日']);
  });

  it('orders Chinese weekdays from Sunday', () => {
    expect(weekdayHeaders('sunday', 'zh')).toEqual(['周日', '周一', '周二', '周三', '周四', '周五', '周六']);
  });

  it('orders English weekdays from Monday', () => {
    expect(weekdayHeaders('monday', 'en')).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  });

  it('orders English weekdays from Sunday', () => {
    expect(weekdayHeaders('sunday', 'en')[0]).toBe('Sun');
    expect(weekdayHeaders('sunday', 'en')[6]).toBe('Sat');
  });
});
