// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CalendarView, VIEW_TYPE_CALENDAR } from '../src/views/calendar-view';
import { TimelineView, VIEW_TYPE_TIMELINE } from '../src/views/timeline-view';
import { JournalIndex, parseJournalNote } from '../src/note-index';
import { DEFAULT_SETTINGS, normalizeSettings } from '../src/settings';
import { translate } from '../src/i18n';
import type { JournalEntry, MoodRecord, MoodScore, ResolvedLanguage } from '../src/types';

const options = { dateFormat: 'YYYY-MM-DD', dateField: 'date' };

function makeEntry(date: string, extra: Partial<JournalEntry> = {}): JournalEntry {
  const content = '---\ndate: ' + date + '\ntitle: Note ' + date + '\n---\n# Note ' + date + '\n\nbody of ' + date;
  const entry = parseJournalNote(
    { path: 'Timeline/Daily/' + date + '.md', basename: date, content, mtime: 1 },
    options,
  );
  return { ...entry!, ...extra };
}

function mood(score: MoodScore): MoodRecord {
  return { score, labels: [], note: '', recordedAt: 'r', updatedAt: 'u' };
}

function fakePlugin(index: JournalIndex, moods: Record<string, MoodRecord>, language: ResolvedLanguage = 'zh') {
  const listeners: Array<() => void> = [];
  const plugin: any = {
    settings: normalizeSettings({}),
    language,
    index,
    moods: {
      getRecord: (date: string) => moods[date],
      getScore: (date: string) => moods[date]?.score,
      exportRecords: () => moods,
    },
    t: (key: string, vars?: Record<string, string | number>) => translate(language, key, vars),
    moodLabel: (score: MoodScore) => translate(language, 'mood.' + (score === -2 ? 'awful' : score === -1 ? 'bad' : score === 0 ? 'neutral' : score === 1 ? 'good' : 'great')),
    onDataChange: (listener: () => void) => {
      listeners.push(listener);
      return () => {
        const at = listeners.indexOf(listener);
        if (at >= 0) listeners.splice(at, 1);
      };
    },
    emitDataChange: () => {
      for (const listener of [...listeners]) listener();
    },
    resolveCoverUrl: () => null,
    handleDateClick: vi.fn(),
    openMoodModal: vi.fn(),
    openTimeline: vi.fn(),
    openEntry: vi.fn(),
  };
  return plugin;
}

describe('CalendarView', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 10, 0, 0));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a month grid with weekday headers and marks today', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const root = view.contentEl;
    expect(root.querySelector('.a-tl-cal-title')?.textContent).toBe('2026年12月');
    expect(root.querySelectorAll('.a-tl-cal-weekday')).toHaveLength(7);
    const cells = root.querySelectorAll('.a-tl-cal-cell');
    expect(cells.length).toBe(35);
    expect(root.querySelectorAll('.a-tl-cal-cell.is-today')).toHaveLength(1);
    expect(view.getViewType()).toBe(VIEW_TYPE_CALENDAR);
    expect(view.getDisplayText()).toBe('日历');
  });

  it('shows entry titles, mood dots and note count badges', async () => {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2026-12-19'), makeEntry('2026-12-19', { path: 'Timeline/Daily/2026-12-19-b.md' })]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(2) });
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const cell = view.contentEl.querySelector('.a-tl-cal-cell.is-today') as HTMLElement;
    expect(cell.classList.contains('has-entry')).toBe(true);
    expect(cell.classList.contains('has-mood')).toBe(true);
    expect(cell.querySelector('.a-tl-cal-entry-title')?.textContent).toBe('Note 2026-12-19');
    expect(cell.querySelector('.a-tl-cal-count')?.textContent).toBe('+1');
    expect(cell.querySelector('.a-tl-cal-mood-dot')).not.toBeNull();
  });

  it('uses the mood bar style when configured', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, { '2026-12-19': mood(-1) });
    plugin.settings = normalizeSettings({ moodMarkerStyle: 'bar' });
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    expect(view.contentEl.querySelector('.a-tl-cal-mood-bar')).not.toBeNull();
    expect(view.contentEl.querySelector('.a-tl-cal-mood-dot')).toBeNull();
  });

  it('opens a mood modal when clicking the mood button and opens entries on cell click', async () => {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2026-12-19')]);
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const cell = view.contentEl.querySelector('.a-tl-cal-cell.is-today') as HTMLElement;
    (cell.querySelector('.a-tl-cal-mood-btn') as HTMLElement).click();
    expect(plugin.openMoodModal).toHaveBeenCalledWith('2026-12-19');
    expect(plugin.handleDateClick).not.toHaveBeenCalled();
    cell.click();
    expect(plugin.handleDateClick).toHaveBeenCalledWith('2026-12-19');
  });

  it('navigates between months with the prev/next buttons', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    (view.contentEl.querySelectorAll('.a-tl-icon-btn')[1] as HTMLElement).click();
    expect(view.contentEl.querySelector('.a-tl-cal-title')?.textContent).toBe('2027年1月');
    (view.contentEl.querySelectorAll('.a-tl-icon-btn')[0] as HTMLElement).click();
    (view.contentEl.querySelectorAll('.a-tl-icon-btn')[0] as HTMLElement).click();
    expect(view.contentEl.querySelector('.a-tl-cal-title')?.textContent).toBe('2026年11月');
  });

  it('renders the on-this-day section for previous years', async () => {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2024-12-19'), makeEntry('2025-12-19')]);
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const rows = view.contentEl.querySelectorAll('.a-tl-on-this-day-row');
    expect(rows.length).toBe(2);
    expect(view.contentEl.querySelector('.a-tl-on-this-day-year')?.textContent).toBe('2025');
  });
});

describe('TimelineView', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 10, 0, 0));
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function setup() {
    const index = new JournalIndex();
    index.replaceAll([
      makeEntry('2026-12-19', { tags: ['life'], favorite: true }),
      makeEntry('2026-11-02', { tags: ['work'] }),
      makeEntry('2026-10-01', { tags: ['life'] }),
    ]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(1) });
    const view = new TimelineView({} as never, plugin);
    return { view, plugin, index };
  }

  it('renders grouped cards with counts', async () => {
    const { view } = setup();
    await view.onOpen();
    const root = view.contentEl;
    expect(view.getViewType()).toBe(VIEW_TYPE_TIMELINE);
    expect(root.querySelectorAll('.a-tl-card')).toHaveLength(3);
    expect(root.querySelectorAll('.a-tl-group')).toHaveLength(3);
    expect(root.querySelector('.a-tl-count')?.textContent).toBe('共 3 条记录');
    expect(root.querySelector('.a-tl-mood-pill')?.textContent).toContain('不错');
    // summary sits below the header so the title row and action buttons share one centered row
    expect(root.querySelector('.a-tl-timeline-header .a-tl-timeline-summary')).toBeNull();
    expect(root.querySelector('.a-tl-tl-topbar > .a-tl-timeline-summary')).not.toBeNull();
  });

  it('filters cards as the search query changes', async () => {
    const { view } = setup();
    await view.onOpen();
    const input = view.contentEl.querySelector('.a-tl-search') as HTMLInputElement;
    input.value = '2026-11-02';
    input.dispatchEvent(new Event('input'));
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(1);
    input.value = 'no-such-text';
    input.dispatchEvent(new Event('input'));
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(0);
    expect(view.contentEl.querySelector('.a-tl-empty')).not.toBeNull();
  });

  it('filters by favorite and mood chips', async () => {
    const { view } = setup();
    await view.onOpen();
    const favBtn = view.contentEl.querySelector('.a-tl-favorite-toggle') as HTMLButtonElement;
    favBtn.click();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(1);
    favBtn.click();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(3);
    const goodChip = [...view.contentEl.querySelectorAll('.a-tl-mood-chip')].find((el) => el.textContent?.includes('不错')) as HTMLButtonElement;
    goodChip.click();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(1);
    goodChip.click();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(3);
  });

  it('opens an entry when clicking a card', async () => {
    const { view, plugin } = setup();
    await view.onOpen();
    (view.contentEl.querySelector('.a-tl-card') as HTMLElement).click();
    expect(plugin.openEntry).toHaveBeenCalledTimes(1);
  });

  it('shows a streak indicator for consecutive mood days', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {
      '2026-12-18': mood(1),
      '2026-12-19': mood(2),
    });
    const view = new TimelineView({} as never, plugin);
    await view.onOpen();
    expect(view.contentEl.querySelector('.a-tl-streak')?.textContent).toBe('连续记录 2 天');
  });

  it('loads more entries with the page size limit', async () => {
    const index = new JournalIndex();
    const many: JournalEntry[] = [];
    for (let day = 1; day <= 15; day += 1) {
      const date = '2026-01-' + String(day).padStart(2, '0');
      many.push(makeEntry(date));
    }
    index.replaceAll(many);
    const plugin = fakePlugin(index, {});
    plugin.settings = normalizeSettings({ timelinePageSize: 10 });
    const view = new TimelineView({} as never, plugin);
    await view.onOpen();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(10);
    (view.contentEl.querySelector('.a-tl-load-more') as HTMLElement).click();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(15);
  });
});

function pressKey(el: Element, key: string): void {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('CalendarView (UI interactions)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 10, 0, 0));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a month summary and a five-colour mood legend', async () => {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2026-12-19')]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(1) });
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    expect(view.contentEl.querySelector('.a-tl-cal-month-count')?.textContent).toBe('本月 1 篇 · 1 天心情');
    expect(view.contentEl.querySelectorAll('.a-tl-cal-legend-item')).toHaveLength(5);
    expect(view.contentEl.querySelectorAll('.a-tl-cal-cell.is-weekend').length).toBeGreaterThan(0);
    expect(view.contentEl.querySelector('.a-tl-cal-hint')?.textContent).toContain('方向键');
  });

  it('exposes an accessible label with date, entry count and mood', async () => {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2026-12-19')]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(1) });
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const cell = view.contentEl.querySelector('.a-tl-cal-cell.is-today') as HTMLElement;
    expect(cell.getAttribute('role')).toBe('gridcell');
    expect(cell.getAttribute('aria-label')).toBe('2026年12月19日，今天，有 1 篇日记，心情：不错');
    expect(cell.getAttribute('data-date')).toBe('2026-12-19');
  });

  it('keeps one roving tabindex and moves focus with arrow keys', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const tabbable = view.contentEl.querySelectorAll('.a-tl-cal-cell[tabindex="0"]');
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0].getAttribute('data-date')).toBe('2026-12-19');
    pressKey(tabbable[0], 'ArrowRight');
    expect(view.contentEl.querySelector('.a-tl-cal-cell[tabindex="0"]')?.getAttribute('data-date')).toBe('2026-12-20');
    pressKey(view.contentEl.querySelector('.a-tl-cal-cell[tabindex="0"]') as Element, 'ArrowDown');
    expect(view.contentEl.querySelector('.a-tl-cal-cell[tabindex="0"]')?.getAttribute('data-date')).toBe('2026-12-27');
  });

  it('follows arrow navigation across month boundaries', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const dec31 = view.contentEl.querySelector('[data-date="2026-12-31"]') as HTMLElement;
    pressKey(dec31, 'ArrowRight');
    expect(view.contentEl.querySelector('.a-tl-cal-title')?.textContent).toBe('2027年1月');
    expect(view.contentEl.querySelector('.a-tl-cal-cell[tabindex="0"]')?.getAttribute('data-date')).toBe('2027-01-01');
  });

  it('switches months with PageUp/PageDown and opens the mood modal with M', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const todayCell = view.contentEl.querySelector('.a-tl-cal-cell.is-today') as HTMLElement;
    pressKey(todayCell, 'PageDown');
    expect(view.contentEl.querySelector('.a-tl-cal-title')?.textContent).toBe('2027年1月');
    const focused = view.contentEl.querySelector('.a-tl-cal-cell[tabindex="0"]') as HTMLElement;
    pressKey(focused, 'm');
    expect(plugin.openMoodModal).toHaveBeenCalledWith('2027-01-01');
    pressKey(focused, 'PageUp');
    expect(view.contentEl.querySelector('.a-tl-cal-title')?.textContent).toBe('2026年12月');
  });

  it('switches month when clicking an outside-month cell instead of opening a note', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const outside = view.contentEl.querySelector('.a-tl-cal-cell.is-outside') as HTMLElement;
    outside.click();
    expect(view.contentEl.querySelector('.a-tl-cal-title')?.textContent).toBe('2026年11月');
    expect(plugin.handleDateClick).not.toHaveBeenCalled();
  });

  it('activates the focused cell with Enter', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const cell = view.contentEl.querySelector('.a-tl-cal-cell.is-today') as HTMLElement;
    pressKey(cell, 'Enter');
    expect(plugin.handleDateClick).toHaveBeenCalledWith('2026-12-19');
  });

  it('goes back to today from another month, pulses todays cell and exposes a tooltip', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    (view.contentEl.querySelectorAll('.a-tl-icon-btn')[1] as HTMLElement).click();
    expect(view.contentEl.querySelector('.a-tl-cal-title')?.textContent).toBe('2027年1月');
    const todayBtn = view.contentEl.querySelector('.a-tl-today-btn') as HTMLElement;
    expect(todayBtn.getAttribute('title')).toBe('回到今天（2026年12月19日）');
    expect(todayBtn.getAttribute('aria-label')).toBe('回到今天（2026年12月19日）');
    expect(todayBtn.classList.contains('a-tl-icon-btn')).toBe(true);
    todayBtn.click();
    expect(view.contentEl.querySelector('.a-tl-cal-title')?.textContent).toBe('2026年12月');
    const cell = view.contentEl.querySelector('[data-date="2026-12-19"]') as HTMLElement;
    expect(cell.classList.contains('is-today')).toBe(true);
    expect(cell.classList.contains('is-today-pulse')).toBe(true);
    expect(cell.getAttribute('tabindex')).toBe('0');
    vi.advanceTimersByTime(900);
    expect(cell.classList.contains('is-today-pulse')).toBe(false);
  });

  it('opens the timeline from the toolbar', async () => {
    const index = new JournalIndex();
    const plugin = fakePlugin(index, {});
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    const button = view.contentEl.querySelector('.a-tl-cal-actions .a-tl-open-timeline-btn') as HTMLElement;
    expect(button.getAttribute('aria-label')).toBe('时间线');
    button.click();
    expect(plugin.openTimeline).toHaveBeenCalledTimes(1);
  });
});

describe('TimelineView (UI interactions)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 10, 0, 0));
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function setup() {
    const index = new JournalIndex();
    index.replaceAll([
      makeEntry('2026-12-19', { tags: ['life'], favorite: true }),
      makeEntry('2026-11-02', { tags: ['work'] }),
      makeEntry('2026-10-01', { tags: ['life'] }),
    ]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(1), '2026-12-18': mood(2) });
    const view = new TimelineView({} as never, plugin);
    return { view, plugin, index };
  }

  it('renders a 7-day mood trend and opens the mood modal from a day', async () => {
    const { view, plugin } = setup();
    await view.onOpen();
    const days = view.contentEl.querySelectorAll('.a-tl-trend-day');
    expect(days).toHaveLength(7);
    const today = days[days.length - 1] as HTMLElement;
    expect(today.classList.contains('is-today')).toBe(true);
    expect(today.classList.contains('has-mood')).toBe(true);
    expect(today.getAttribute('aria-label')).toContain('2026-12-19');
    const weekdays = [...days].map((day) => day.querySelector('.a-tl-trend-weekday')?.textContent);
    expect(weekdays).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    today.click();
    expect(plugin.openMoodModal).toHaveBeenCalledWith('2026-12-19');
  });

  it('rebuilds the static labels when the interface language changes', async () => {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2026-12-19', { tags: ['life'] })]);
    const plugin = fakePlugin(index, {});
    const listeners = new Set<() => void>();
    plugin.onDataChange = (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    };
    plugin.t = (key: string, vars?: Record<string, string | number>) => translate(plugin.language, key, vars);
    const view = new TimelineView({} as never, plugin);
    await view.onOpen();
    expect(view.contentEl.querySelector('.a-tl-timeline-title')?.textContent).toBe('时间线');
    plugin.language = 'en';
    [...listeners].forEach((listener) => listener());
    expect(view.contentEl.querySelector('.a-tl-timeline-title')?.textContent).toBe('Timeline');
    // state survives the rebuild
    expect(view.contentEl.querySelectorAll('.a-tl-card').length).toBeGreaterThan(0);
  });

  it('shows the clear button only when filters are active and resets everything', async () => {
    const { view } = setup();
    await view.onOpen();
    const clearBtn = view.contentEl.querySelector('.a-tl-clear-btn') as HTMLElement;
    const input = view.contentEl.querySelector('.a-tl-search') as HTMLInputElement;
    expect(clearBtn.classList.contains('is-hidden')).toBe(true);
    input.value = '2026-11-02';
    input.dispatchEvent(new Event('input'));
    expect(clearBtn.classList.contains('is-hidden')).toBe(false);
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(1);
    clearBtn.click();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(3);
    expect(input.value).toBe('');
    expect(clearBtn.classList.contains('is-hidden')).toBe(true);
  });

  it('clears the search query with the search clear button', async () => {
    const { view } = setup();
    await view.onOpen();
    const input = view.contentEl.querySelector('.a-tl-search') as HTMLInputElement;
    const searchClear = view.contentEl.querySelector('.a-tl-search-clear') as HTMLElement;
    expect(searchClear.classList.contains('is-hidden')).toBe(true);
    input.value = '2026-11-02';
    input.dispatchEvent(new Event('input'));
    expect(searchClear.classList.contains('is-hidden')).toBe(false);
    searchClear.click();
    expect(input.value).toBe('');
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(3);
    expect(searchClear.classList.contains('is-hidden')).toBe(true);
  });

  it('offers an empty-state action that clears active filters', async () => {
    const { view } = setup();
    await view.onOpen();
    const input = view.contentEl.querySelector('.a-tl-search') as HTMLInputElement;
    input.value = 'no-such-text';
    input.dispatchEvent(new Event('input'));
    const action = view.contentEl.querySelector('.a-tl-empty-action') as HTMLElement;
    expect(action.textContent).toBe('清除筛选');
    action.click();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(3);
  });

  it('renders group counts and a card month heading', async () => {
    const { view } = setup();
    await view.onOpen();
    const counts = [...view.contentEl.querySelectorAll('.a-tl-group-count')].map((el) => el.textContent);
    expect(counts).toEqual(['1 篇', '1 篇', '1 篇']);
    expect(view.contentEl.querySelector('.a-tl-timeline-title')?.textContent).toBe('时间线');
  });

  it('filters by date range inputs and toggles active mood chips', async () => {
    const { view } = setup();
    await view.onOpen();
    const inputs = view.contentEl.querySelectorAll('.a-tl-date-input');
    const from = inputs[0] as HTMLInputElement;
    from.value = '2026-11-01';
    from.dispatchEvent(new Event('change'));
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(2);

    const goodChip = [...view.contentEl.querySelectorAll('.a-tl-mood-chip')].find((el) =>
      el.textContent?.includes('不错'),
    ) as HTMLElement;
    goodChip.click();
    expect(goodChip.classList.contains('is-active')).toBe(true);
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(1);
  });

  it('collapses and expands the topbar from the chevron button and remembers the choice', async () => {
    const { view } = setup();
    await view.onOpen();
    const btn = view.contentEl.querySelector('.a-tl-collapse-btn') as HTMLElement;
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(btn.getAttribute('aria-label')).toBe('折叠筛选区');
    expect(view.contentEl.classList.contains('is-topbar-collapsed')).toBe(false);
    expect(view.contentEl.querySelector('.a-tl-tl-collapsible .a-tl-filters')).not.toBeNull();
    btn.click();
    expect(view.contentEl.classList.contains('is-topbar-collapsed')).toBe(true);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(btn.getAttribute('aria-label')).toBe('展开筛选区');
    expect(window.localStorage.getItem('a-timeline:timeline-topbar-collapsed')).toBe('1');
    expect(view.contentEl.querySelector('.a-tl-tl-collapsed-hint')?.textContent).toContain('筛选已折叠');
    btn.click();
    expect(view.contentEl.classList.contains('is-topbar-collapsed')).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(window.localStorage.getItem('a-timeline:timeline-topbar-collapsed')).toBe('0');
  });

  it('restores the collapsed preference on open', async () => {
    const { view } = setup();
    window.localStorage.setItem('a-timeline:timeline-topbar-collapsed', '1');
    await view.onOpen();
    expect(view.contentEl.classList.contains('is-topbar-collapsed')).toBe(true);
    expect(view.contentEl.querySelector('.a-tl-collapse-btn')?.getAttribute('aria-expanded')).toBe('false');
    expect(view.contentEl.querySelector('.a-tl-collapse-btn')?.getAttribute('aria-label')).toBe('展开筛选区');
  });

  it('switches to the timeline rail view with month markers, mood nodes and gap hints', async () => {
    const index = new JournalIndex();
    index.replaceAll([
      makeEntry('2026-12-19', { wordCount: 60 }),
      makeEntry('2026-12-16', { wordCount: 20 }),
      makeEntry('2026-12-12', { wordCount: 40 }),
      makeEntry('2026-11-02', { wordCount: 10 }),
    ]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(2) });
    const view = new TimelineView({} as never, plugin);
    await view.onOpen();
    const modeBtn = view.contentEl.querySelector('.a-tl-mode-btn') as HTMLElement;
    expect(modeBtn.classList.contains('a-tl-icon-btn')).toBe(true);
    expect(modeBtn.getAttribute('aria-label')).toBe('切换到时间线视图');
    expect(view.contentEl.querySelector('.a-tl-timeline-rail')).toBeNull();

    modeBtn.click();
    expect(view.contentEl.classList.contains('is-timeline-mode')).toBe(true);
    expect(modeBtn.getAttribute('aria-label')).toBe('切换到列表视图');
    expect(window.localStorage.getItem('a-timeline:timeline-view-mode')).toBe('timeline');

    const rail = view.contentEl.querySelector('.a-tl-timeline-rail');
    expect(rail).not.toBeNull();
    const items = [...view.contentEl.querySelectorAll('.a-tl-rail-item')];
    expect(items).toHaveLength(4);
    // cards alternate left/right around the centred axis, restarting per month
    expect(items[0].classList.contains('is-right')).toBe(true);
    expect(items[1].classList.contains('is-left')).toBe(true);
    expect(items[2].classList.contains('is-right')).toBe(true);
    expect(items[3].classList.contains('is-right')).toBe(true);
    const months = [...view.contentEl.querySelectorAll('.a-tl-rail-month-label')].map((el) => el.textContent ?? '');
    expect(months).toHaveLength(2);
    expect(months[0]).toContain('2026年12月');
    expect(months[1]).toContain('2026年11月');

    const gaps = [...view.contentEl.querySelectorAll('.a-tl-rail-gap-label')].map((el) => el.textContent);
    expect(gaps).toEqual(['间隔 3 天', '间隔 4 天']);

    const todayItem = view.contentEl.querySelector('.a-tl-rail-item[data-date="2026-12-19"]') as HTMLElement;
    expect(todayItem.classList.contains('is-today')).toBe(true);
    const todayNode = todayItem.querySelector('.a-tl-rail-node') as HTMLElement;
    expect(todayNode.classList.contains('has-mood')).toBe(true);
    expect(todayNode.style.getPropertyValue('--a-tl-mood-color')).toBe('#d9534f');
    // node offset is driven by the diary word count (maxWords=60)
    expect(todayNode.style.getPropertyValue('--a-tl-node-shift')).toBe('40px');
    const smallerNode = items[1].querySelector('.a-tl-rail-node') as HTMLElement;
    expect(smallerNode.style.getPropertyValue('--a-tl-node-shift')).toBe('-26px');
    expect(todayItem.querySelector('.a-tl-rail-relative')?.textContent).toBe('今天');
    expect(todayItem.querySelector('.a-tl-rail-date')?.textContent).toBe('2026年12月19日');

    // cards inside the rail still open entries
    (todayItem.querySelector('.a-tl-card') as HTMLElement).click();
    expect(plugin.openEntry).toHaveBeenCalledTimes(1);

    // filters still apply in rail mode
    const input = view.contentEl.querySelector('.a-tl-search') as HTMLInputElement;
    input.value = '2026-11-02';
    input.dispatchEvent(new Event('input'));
    expect(view.contentEl.querySelectorAll('.a-tl-rail-item')).toHaveLength(1);
  });

  it('honours configured mood colours in the rail node and the calendar legend', async () => {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2026-12-19', { wordCount: 60 })]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(2) });
    plugin.settings.moodColors = { ...plugin.settings.moodColors, 2: '#123456' };
    const view = new TimelineView({} as never, plugin);
    await view.onOpen();
    (view.contentEl.querySelector('.a-tl-mode-btn') as HTMLElement).click();
    const node = view.contentEl.querySelector('.a-tl-rail-node.has-mood') as HTMLElement;
    expect(node.style.getPropertyValue('--a-tl-mood-color')).toBe('#123456');
    const calendar = new CalendarView({} as never, plugin);
    await calendar.onOpen();
    const dots = [...calendar.contentEl.querySelectorAll('.a-tl-cal-legend-item .a-tl-legend-dot')] as HTMLElement[];
    expect(dots[4].style.backgroundColor).toBe('rgb(18, 52, 86)');
  });

  it('restores the timeline view mode from localStorage and switches back to list', async () => {
    const { view } = setup();
    window.localStorage.setItem('a-timeline:timeline-view-mode', 'timeline');
    await view.onOpen();
    expect(view.contentEl.classList.contains('is-timeline-mode')).toBe(true);
    expect(view.contentEl.querySelectorAll('.a-tl-rail-item')).toHaveLength(3);
    const modeBtn = view.contentEl.querySelector('.a-tl-mode-btn') as HTMLElement;
    expect(modeBtn.getAttribute('aria-label')).toBe('切换到列表视图');
    modeBtn.click();
    expect(view.contentEl.classList.contains('is-timeline-mode')).toBe(false);
    expect(view.contentEl.querySelector('.a-tl-timeline-rail')).toBeNull();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(3);
    expect(window.localStorage.getItem('a-timeline:timeline-view-mode')).toBe('list');
  });

  it('opens the mood modal for today from the header button', async () => {
    const { view, plugin } = setup();
    await view.onOpen();
    const recordBtn = view.contentEl.querySelector('.a-tl-record-mood-btn') as HTMLElement;
    expect(recordBtn.classList.contains('a-tl-icon-btn')).toBe(true);
    expect(recordBtn.getAttribute('aria-label')).toBe('记录今日心情');
    expect(recordBtn.textContent).not.toContain('记录今日心情');
    recordBtn.click();
    expect(plugin.openMoodModal).toHaveBeenCalledWith('2026-12-19');
  });
});

describe('mood colours follow the settings live', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 10, 0, 0));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('recolours the timeline filter chips and the calendar legend after a settings change', async () => {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2026-12-19')]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(2) });
    const view = new TimelineView({} as never, plugin);
    await view.onOpen();
    const calendar = new CalendarView({} as never, plugin);
    await calendar.onOpen();

    const chip = [...view.contentEl.querySelectorAll('.a-tl-mood-chip')].find((el) =>
      el.textContent?.includes('很棒'),
    ) as HTMLElement;
    const chipDot = chip.querySelector('.a-tl-mood-chip-dot') as HTMLElement;
    expect(chip.style.getPropertyValue('--a-tl-mood-color')).toBe('#d9534f');
    expect(chipDot.style.backgroundColor).toBe('rgb(217, 83, 79)');

    plugin.settings.moodColors = { ...plugin.settings.moodColors, 2: '#123456' };
    plugin.emitDataChange();

    expect(chip.style.getPropertyValue('--a-tl-mood-color')).toBe('#123456');
    expect(chipDot.style.backgroundColor).toBe('rgb(18, 52, 86)');
    const legendDots = [...calendar.contentEl.querySelectorAll('.a-tl-cal-legend-item .a-tl-legend-dot')] as HTMLElement[];
    expect(legendDots).toHaveLength(5);
    expect(legendDots[4].style.backgroundColor).toBe('rgb(18, 52, 86)');
  });
});

describe('timeline filter dropdowns', () => {
  function setup() {
    const index = new JournalIndex();
    index.replaceAll([
      makeEntry('2026-12-19', { tags: ['life'], favorite: true }),
      makeEntry('2026-11-02', { tags: ['work'] }),
      makeEntry('2026-10-01', { tags: ['life'] }),
    ]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(1) });
    const view = new TimelineView({} as never, plugin);
    return { view, plugin, index };
  }

  it('filters through the custom tag and cover dropdowns', async () => {
    const { view } = setup();
    await view.onOpen();
    const dropdowns = [...view.contentEl.querySelectorAll('.a-tl-dropdown')] as HTMLElement[];
    expect(dropdowns).toHaveLength(2);
    expect(dropdowns[0].querySelector('.a-tl-dropdown-label')?.textContent).toBe('全部标签');
    expect(dropdowns[1].querySelector('.a-tl-dropdown-label')?.textContent).toBe('全部封面');

    const openRows = (): HTMLElement[] => {
      const menus = [...document.body.querySelectorAll('.a-tl-dropdown-menu')];
      const menu = menus[menus.length - 1];
      return menu ? ([...menu.querySelectorAll('.a-tl-dropdown-option')] as HTMLElement[]) : [];
    };
    (dropdowns[0].querySelector('.a-tl-dropdown-trigger') as HTMLElement).click();
    const tagRows = openRows();
    expect(tagRows.map((row) => row.getAttribute('data-value'))).toEqual(['', 'life', 'work']);
    tagRows[2].click();
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(1);

    (dropdowns[1].querySelector('.a-tl-dropdown-trigger') as HTMLElement).click();
    const coverRows = openRows();
    expect(coverRows.map((row) => row.textContent)).toEqual(['全部封面', '有封面', '无封面']);
    coverRows[1].click();
    expect(dropdowns[1].querySelector('.a-tl-dropdown-label')?.textContent).toBe('有封面');
    expect(view.contentEl.querySelectorAll('.a-tl-card')).toHaveLength(0);
  });
});
