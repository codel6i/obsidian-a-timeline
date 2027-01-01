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

function mood(score: MoodScore, labels: string[] = []): MoodRecord {
  return { score, labels, note: '', recordedAt: 'r', updatedAt: 'u' };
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
    openTimelineFilteredByMood: vi.fn(),
    saveSettings: vi.fn(async (patch: Record<string, unknown>) => {
      plugin.settings = normalizeSettings({ ...plugin.settings, ...patch });
      for (const listener of [...listeners]) listener();
    }),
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
    (view.contentEl.querySelector('.a-tl-cal-next') as HTMLElement).click();
    expect(view.contentEl.querySelector('.a-tl-cal-title')?.textContent).toBe('2027年1月');
    (view.contentEl.querySelector('.a-tl-cal-prev') as HTMLElement).click();
    (view.contentEl.querySelector('.a-tl-cal-prev') as HTMLElement).click();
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
    (view.contentEl.querySelector('.a-tl-cal-next') as HTMLElement).click();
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

describe('CalendarView mood board', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 10, 0, 0));
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
    // dropdown menus live in <body>: drop the ones a test left open
    document.body.innerHTML = '';
  });

  // The reference design: 14 days in December — awful 2, bad 3, neutral 1, good 5, great 3.
  function boardMoods(): Record<string, MoodRecord> {
    return {
      '2026-12-01': mood(-2, ['life']),
      '2026-12-02': mood(-2, ['work']),
      '2026-12-03': mood(-1, ['life']),
      '2026-12-04': mood(-1, ['reading']),
      '2026-12-05': mood(-1, ['work']),
      '2026-12-06': mood(0, ['life']),
      '2026-12-07': mood(1, ['reading']),
      '2026-12-13': mood(1, ['life']),
      '2026-12-14': mood(1, ['work']),
      '2026-12-15': mood(1, ['reading']),
      '2026-12-16': mood(2, ['life']),
      '2026-12-17': mood(2, ['reading']),
      '2026-12-18': mood(2, ['work']),
      '2026-12-19': mood(1, ['life']),
    };
  }

  async function openBoard(moods: Record<string, MoodRecord> = boardMoods()) {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2026-12-19')]);
    const plugin = fakePlugin(index, moods);
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    return { view, plugin };
  }

  it('is expanded by default, sits under the calendar hint and has an active toolbar toggle', async () => {
    const { view } = await openBoard();
    const root = view.contentEl;
    const board = root.querySelector('.a-tl-mood-board') as HTMLElement;
    expect(board).not.toBeNull();
    const hint = root.querySelector('.a-tl-cal-hint') as HTMLElement;
    expect(hint.nextElementSibling).toBe(board);
    expect(root.querySelector('.a-tl-mood-board + .a-tl-on-this-day')).toBeNull();

    const toggle = root.querySelector('.a-tl-cal-actions .a-tl-mood-board-btn') as HTMLElement;
    expect(toggle.classList.contains('a-tl-icon-btn')).toBe(true);
    expect(toggle.classList.contains('is-active')).toBe(true);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('隐藏心情看板');
    // no title row: the collapse control sits at the right end of the dropdown row
    expect(root.querySelector('.a-tl-board-heading')).toBeNull();
    const controls = board.querySelector('.a-tl-board-controls') as HTMLElement;
    const collapse = controls.querySelector('.a-tl-board-collapse') as HTMLElement;
    expect(collapse).not.toBeNull();
    expect(controls.lastElementChild).toBe(collapse);
    expect(collapse.classList.contains('a-tl-icon-btn')).toBe(true);
    expect(collapse.getAttribute('aria-expanded')).toBe('true');
    expect(collapse.getAttribute('aria-label')).toBe('收起心情统计');
    expect(board.querySelector('.a-tl-board-body')).not.toBeNull();
    // the toggle sits between "back to today" and "timeline"
    const actions = [...root.querySelectorAll('.a-tl-cal-actions button')];
    expect(actions.map((el) => el.className)).toEqual([
      'a-tl-icon-btn a-tl-today-btn',
      'a-tl-icon-btn a-tl-mood-board-btn is-active',
      'a-tl-icon-btn a-tl-open-timeline-btn',
    ]);
  });

  it('renders the three metrics, the share bar and five distribution rows', async () => {
    const { view } = await openBoard();
    const board = view.contentEl.querySelector('.a-tl-mood-board') as HTMLElement;

    const labels = [...board.querySelectorAll('.a-tl-board-metric-label')].map((el) => el.textContent);
    expect(labels).toEqual(['记录天数', '平均心情', '连续记录']);
    const values = [...board.querySelectorAll('.a-tl-board-metric-value')].map((el) => el.textContent);
    expect(values).toEqual(['14天', '+0.3', '7天']);

    const segments = [...board.querySelectorAll('.a-tl-board-share-seg')] as HTMLElement[];
    expect(segments).toHaveLength(5);
    expect(segments.map((el) => el.style.flexGrow)).toEqual(['2', '3', '1', '5', '3']);

    const rows = [...board.querySelectorAll('.a-tl-board-row')] as HTMLElement[];
    expect(rows).toHaveLength(5);
    expect(rows.map((row) => row.querySelector('.a-tl-board-name')?.textContent)).toEqual([
      '很糟',
      '不好',
      '一般',
      '不错',
      '很棒',
    ]);
    expect(rows.map((row) => row.querySelector('.a-tl-board-days')?.textContent)).toEqual([
      '2 天',
      '3 天',
      '1 天',
      '5 天',
      '3 天',
    ]);
    expect(rows.map((row) => row.querySelector('.a-tl-board-percent')?.textContent)).toEqual([
      '14%',
      '21%',
      '7%',
      '36%',
      '21%',
    ]);
    // the longest bar (5 days) fills the whole track
    const fills = rows.map((row) => (row.querySelector('.a-tl-board-fill') as HTMLElement).style.width);
    expect(fills).toEqual(['40%', '60%', '20%', '100%', '60%']);
    expect(board.querySelector('.a-tl-board-hint')?.textContent).toContain('点击某一行');
  });

  it('paints every bar and face with the configured mood colours and repaints after a change', async () => {
    const { view, plugin } = await openBoard();
    const board = view.contentEl.querySelector('.a-tl-mood-board') as HTMLElement;
    const fills = [...board.querySelectorAll('.a-tl-board-fill')] as HTMLElement[];
    expect(fills.map((el) => el.style.backgroundColor)).toEqual([
      'rgb(46, 157, 91)',
      'rgb(124, 179, 66)',
      'rgb(154, 160, 166)',
      'rgb(232, 145, 58)',
      'rgb(217, 83, 79)',
    ]);
    const faces = [...board.querySelectorAll('.a-tl-board-row .a-tl-board-face')] as HTMLElement[];
    expect(faces).toHaveLength(5);
    expect(faces[4].style.color).toBe('rgb(217, 83, 79)');
    expect(faces[4].querySelector('svg')).not.toBeNull();
    // the average face uses the colour of the "good" level
    expect((board.querySelector('.a-tl-board-metric-value .a-tl-board-face') as HTMLElement).style.color).toBe(
      'rgb(232, 145, 58)',
    );

    plugin.settings.moodColors = { ...plugin.settings.moodColors, 2: '#123456' };
    plugin.emitDataChange();
    const repainted = [...view.contentEl.querySelectorAll('.a-tl-board-fill')] as HTMLElement[];
    expect(repainted[4].style.backgroundColor).toBe('rgb(18, 52, 86)');
    const repaintedSegments = [...view.contentEl.querySelectorAll('.a-tl-board-share-seg')] as HTMLElement[];
    expect(repaintedSegments[4].style.backgroundColor).toBe('rgb(18, 52, 86)');
    const repaintedFaces = [...view.contentEl.querySelectorAll('.a-tl-board-row .a-tl-board-face')] as HTMLElement[];
    expect(repaintedFaces[4].style.color).toBe('rgb(18, 52, 86)');
  });

  it('offers range and label dropdowns whose menus show the day counts', async () => {
    const { view } = await openBoard();
    const board = view.contentEl.querySelector('.a-tl-mood-board') as HTMLElement;
    const dropdowns = [...board.querySelectorAll('.a-tl-dropdown')] as HTMLElement[];
    expect(dropdowns).toHaveLength(2);
    expect(dropdowns[0].querySelector('.a-tl-dropdown-label')?.textContent).toBe('本月');
    expect(dropdowns[1].querySelector('.a-tl-dropdown-label')?.textContent).toBe('全部标签');

    const openRows = (): HTMLElement[] => {
      const menus = [...document.body.querySelectorAll('.a-tl-dropdown-menu')];
      const menu = menus[menus.length - 1];
      return menu ? ([...menu.querySelectorAll('.a-tl-dropdown-option')] as HTMLElement[]) : [];
    };
    (dropdowns[0].querySelector('.a-tl-dropdown-trigger') as HTMLElement).click();
    expect(openRows().map((row) => row.getAttribute('data-value'))).toEqual([
      'month',
      '30d',
      '90d',
      'year',
      'all',
    ]);

    (dropdowns[1].querySelector('.a-tl-dropdown-trigger') as HTMLElement).click();
    const rows = openRows();
    expect(rows.map((row) => row.getAttribute('data-value'))).toEqual(['', 'life', 'reading', 'work']);
    expect(rows.map((row) => row.querySelector('.a-tl-dropdown-option-label')?.textContent)).toEqual([
      '全部标签',
      '#life',
      '#reading',
      '#work',
    ]);
    // the selected row shows its check mark; every other row shows its day count
    expect(rows[0].classList.contains('is-selected')).toBe(true);
    expect(rows[0].querySelector('.a-tl-dropdown-option-meta')).toBeNull();
    expect(rows[0].querySelector('.a-tl-dropdown-option-check')).not.toBeNull();
    expect(rows.slice(1).map((row) => row.querySelector('.a-tl-dropdown-option-meta')?.textContent)).toEqual([
      '6',
      '4',
      '4',
    ]);
  });

  it('recomputes the board when the range or the label changes', async () => {
    const { view } = await openBoard();
    const board = view.contentEl.querySelector('.a-tl-mood-board') as HTMLElement;
    const dropdowns = [...board.querySelectorAll('.a-tl-dropdown')] as HTMLElement[];
    const pick = (dropdown: HTMLElement, value: string): void => {
      (dropdown.querySelector('.a-tl-dropdown-trigger') as HTMLElement).click();
      const menus = [...document.body.querySelectorAll('.a-tl-dropdown-menu')];
      const row = [...menus[menus.length - 1].querySelectorAll('.a-tl-dropdown-option')].find(
        (el) => el.getAttribute('data-value') === value,
      ) as HTMLElement;
      row.click();
    };

    pick(dropdowns[1], 'work');
    let rows = [...view.contentEl.querySelectorAll('.a-tl-board-row')];
    expect(rows.map((row) => row.querySelector('.a-tl-board-days')?.textContent)).toEqual([
      '1 天',
      '1 天',
      '0 天',
      '1 天',
      '1 天',
    ]);
    expect(view.contentEl.querySelector('.a-tl-board-metric-value')?.textContent).toBe('4天');

    const next = [...view.contentEl.querySelectorAll('.a-tl-mood-board .a-tl-dropdown')] as HTMLElement[];
    pick(next[1], '');
    pick(next[0], 'year');
    expect(view.contentEl.querySelector('.a-tl-cal-toolbar .a-tl-dropdown')).toBeNull();
    const labels = [...view.contentEl.querySelectorAll('.a-tl-mood-board .a-tl-dropdown-label')].map(
      (el) => el.textContent,
    );
    expect(labels).toEqual(['本年', '全部标签']);
    expect(view.contentEl.querySelector('.a-tl-board-metric-value')?.textContent).toBe('14天');
  });

  it('shows the dashed empty state when the range has no mood records', async () => {
    const { view } = await openBoard({ '2026-11-02': mood(1) });
    const board = view.contentEl.querySelector('.a-tl-mood-board') as HTMLElement;
    const empty = board.querySelector('.a-tl-board-empty') as HTMLElement;
    expect(empty).not.toBeNull();
    expect(empty.querySelector('.a-tl-board-empty-title')?.textContent).toBe('这个范围内还没有心情记录');
    expect(empty.querySelector('.a-tl-board-empty-hint')?.textContent).toBe('换个范围或标签，或者按 M 记录心情');
    expect(board.querySelector('.a-tl-board-rows')).toBeNull();
    expect(board.querySelector('.a-tl-board-metrics')).toBeNull();
    // the two dropdowns stay usable so the range / label can be changed
    expect(board.querySelectorAll('.a-tl-dropdown')).toHaveLength(2);
  });

  it('filters the timeline by mood when a row is clicked', async () => {
    const { view, plugin } = await openBoard();
    const rows = [...view.contentEl.querySelectorAll('.a-tl-board-row')] as HTMLElement[];
    rows[3].click();
    expect(plugin.openTimelineFilteredByMood).toHaveBeenCalledWith(1);
    rows[0].click();
    expect(plugin.openTimelineFilteredByMood).toHaveBeenCalledWith(-2);
  });

  it('folds the stats from the icon in the dropdown row, keeps the row and remembers it', async () => {
    const { view } = await openBoard();
    const icon = (): HTMLElement => view.contentEl.querySelector('.a-tl-board-collapse') as HTMLElement;
    // the stylesheet hides this element while the board is folded (jsdom has no stylesheet)
    const body = (): HTMLElement | null => {
      const el = view.contentEl.querySelector('.a-tl-board-body') as HTMLElement | null;
      return el && view.contentEl.querySelector('.a-tl-mood-board.is-collapsed') ? null : el;
    };
    expect(body()).not.toBeNull();

    icon().click();
    // the dropdown row (and its icon) stays, the stats below it are folded away
    expect(view.contentEl.querySelector('.a-tl-mood-board.is-collapsed')).not.toBeNull();
    expect(body()).toBeNull();
    expect(view.contentEl.querySelectorAll('.a-tl-mood-board .a-tl-dropdown')).toHaveLength(2);
    expect(icon().getAttribute('aria-expanded')).toBe('false');
    expect(icon().getAttribute('aria-label')).toBe('展开心情统计');
    expect(window.localStorage.getItem('a-timeline:calendar-mood-board-collapsed')).toBe('1');

    icon().click();
    expect(view.contentEl.querySelector('.a-tl-mood-board.is-collapsed')).toBeNull();
    expect(body()).not.toBeNull();
    expect(icon().getAttribute('aria-expanded')).toBe('true');
    expect(icon().getAttribute('aria-label')).toBe('收起心情统计');
    expect(window.localStorage.getItem('a-timeline:calendar-mood-board-collapsed')).toBe('0');

    // a fresh view starts folded when it was left that way
    window.localStorage.setItem('a-timeline:calendar-mood-board-collapsed', '1');
    const reopened = await openBoard();
    expect(reopened.view.contentEl.querySelector('.a-tl-mood-board.is-collapsed')).not.toBeNull();
  });

  it('hides the whole board from the toolbar button and respects the setting', async () => {
    const { view, plugin } = await openBoard();
    const toggle = view.contentEl.querySelector('.a-tl-mood-board-btn') as HTMLElement;
    toggle.click();
    expect(plugin.saveSettings).toHaveBeenCalledWith({ showMoodBoard: false });
    expect(view.contentEl.querySelector('.a-tl-mood-board')).toBeNull();
    expect(view.contentEl.querySelector('.a-tl-mood-board-btn')?.classList.contains('is-active')).toBe(false);

    toggle.click();
    expect(view.contentEl.querySelector('.a-tl-mood-board')).not.toBeNull();

    plugin.settings = normalizeSettings({ showMoodBoard: false });
    plugin.emitDataChange();
    expect(view.contentEl.querySelector('.a-tl-mood-board')).toBeNull();
  });

  it('closes an open board menu when the view re-renders', async () => {
    const { view, plugin } = await openBoard();
    const trigger = view.contentEl.querySelector('.a-tl-mood-board .a-tl-dropdown-trigger') as HTMLElement;
    trigger.click();
    expect(document.body.querySelector('.a-tl-dropdown-menu')).not.toBeNull();
    plugin.emitDataChange();
    expect(document.body.querySelector('.a-tl-dropdown-menu')).toBeNull();
    expect(view.contentEl.querySelectorAll('.a-tl-mood-board .a-tl-dropdown')).toHaveLength(2);
  });
});

describe('CalendarView mood board fitting', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 10, 0, 0));
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  interface Layout {
    /** Bottom of the view (its scrollport). */
    viewBottom: number;
    /** Top of the visible status bar pill; omit when there is none. */
    statusTop?: number;
    /** Top of the `.status-bar` element itself (defaults to the pill top). */
    statusBarTop?: number;
    /** Use this status bar element instead of creating one. */
    statusBar?: HTMLElement;
    /** How far the view is scrolled down (everything inside moves up by this much). */
    scrollTop?: number;
    gridTop?: number;
    boardHeight?: number;
  }

  // jsdom has no layout: compute the rects from the row height the view currently asks for
  // (--a-tl-cal-cell-h, 72px by default), five week rows and 6px gaps.
  function stubLayout(view: CalendarView, layout: Layout): void {
    const root = view.contentEl;
    const grid = root.querySelector('.a-tl-cal-grid') as HTMLElement;
    const board = root.querySelector('.a-tl-mood-board') as HTMLElement;
    root.style.padding = '10px 12px 28px';
    Object.defineProperty(root, 'clientHeight', { value: layout.viewBottom, configurable: true });
    const scroll = layout.scrollTop ?? 0;
    Object.defineProperty(root, 'scrollTop', { value: scroll, configurable: true });
    const gridTop = (layout.gridTop ?? 300) - scroll;
    const weeks = Math.ceil(grid.children.length / 7);
    const rect = (top: number, bottom: number): DOMRect =>
      ({ top, bottom, left: 0, right: 400, width: 400, height: bottom - top, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;
    root.getBoundingClientRect = () => rect(0, layout.viewBottom);
    grid.getBoundingClientRect = () => {
      const cell = Number.parseFloat(root.style.getPropertyValue('--a-tl-cal-cell-h')) || 72;
      return rect(gridTop, gridTop + weeks * cell + (weeks - 1) * 6);
    };
    board.getBoundingClientRect = () => {
      // folded: only the dropdown row is left
      const height = board.classList.contains('is-collapsed') ? 40 : (layout.boardHeight ?? 300);
      const bottom = grid.getBoundingClientRect().bottom + height;
      return rect(grid.getBoundingClientRect().bottom, bottom);
    };
    if (layout.statusBar) return;
    for (const el of [...document.querySelectorAll('.status-bar')]) el.remove();
    if (layout.statusTop !== undefined) {
      const status = document.createElement('div');
      status.className = 'status-bar';
      status.getBoundingClientRect = () =>
        rect((layout.statusBarTop ?? (layout.statusTop as number)) - scroll, layout.viewBottom - scroll);
      // the visible pill is a child that sticks out above the bar element
      const pill = document.createElement('div');
      pill.getBoundingClientRect = () => rect((layout.statusTop as number) - scroll, layout.viewBottom - scroll);
      status.appendChild(pill);
      document.body.appendChild(status);
    }
  }

  async function open() {
    const index = new JournalIndex();
    index.replaceAll([makeEntry('2026-12-19')]);
    const plugin = fakePlugin(index, { '2026-12-19': mood(1) });
    const view = new CalendarView({} as never, plugin);
    await view.onOpen();
    return { view, plugin };
  }

  function fit(view: CalendarView, layout: Layout): string {
    stubLayout(view, layout);
    (view as unknown as { fitCalendar(): void }).fitCalendar();
    return view.contentEl.style.getPropertyValue('--a-tl-cal-cell-h');
  }

  it('keeps the default row height when the board already fits', async () => {
    const { view } = await open();
    // 300 + 5*72 + 24 + 150 = 834, above both the bottom padding (1172) and the status bar (1100)
    expect(fit(view, { viewBottom: 1200, statusTop: 1100, boardHeight: 150 })).toBe('');
  });

  it('shrinks the week rows by the measured overflow', async () => {
    const { view } = await open();
    // at 72px the board ends at 834: 62px over the bottom padding at 772 -> 72 - ceil(62/5) = 59px,
    // which ends at 769
    expect(fit(view, { viewBottom: 800, statusTop: 780, boardHeight: 150 })).toBe('59px');
    // without a status bar only the bottom padding counts (832): 2px over -> 71px
    expect(fit(view, { viewBottom: 860, boardHeight: 150 })).toBe('71px');
    // a status bar that covers more than the padding wins (limit 700): 134px over -> 72 - 27 = 45 -> 48px
    expect(fit(view, { viewBottom: 800, statusTop: 700, boardHeight: 150 })).toBe('48px');
    // the pill sticks out above the .status-bar element: its top (800) counts, not the element's (850)
    expect(fit(view, { viewBottom: 900, statusTop: 800, statusBarTop: 850, boardHeight: 150 })).toBe('65px');
  });

  it('never shrinks the week rows below 48px', async () => {
    const { view } = await open();
    // 300px of board under a 300px grid top cannot fit in 780px, so it stops at the floor
    expect(fit(view, { viewBottom: 800, statusTop: 780 })).toBe('48px');
    expect(fit(view, { viewBottom: 400, statusTop: 380 })).toBe('48px');
  });

  it('fits again when the status bar grows over the board', async () => {
    const rect = (top: number, bottom: number): DOMRect =>
      ({ top, bottom, left: 0, right: 400, width: 400, height: bottom - top, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;
    // the bar sits at the very bottom; its pill shows up (and sticks up) only later
    const status = document.createElement('div');
    status.className = 'status-bar';
    status.getBoundingClientRect = () => rect(790, 820);
    document.body.appendChild(status);
    const { view } = await open();
    // only the bottom padding limits the board (800 - 28 = 772): at 72px it ends at 834,
    // 62px over -> 72 - 13 = 59px, which ends at 769
    stubLayout(view, { viewBottom: 800, boardHeight: 150, statusBar: status });
    (view as unknown as { fitCalendar(): void }).fitCalendar();
    expect(view.contentEl.style.getPropertyValue('--a-tl-cal-cell-h')).toBe('59px');

    const pill = document.createElement('div');
    pill.getBoundingClientRect = () => rect(700, 820);
    status.appendChild(pill);
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    // the pill now limits the board to 700: 59px rows end at 769, 69px over -> 45 -> the 48px floor
    expect(view.contentEl.style.getPropertyValue('--a-tl-cal-cell-h')).toBe('48px');
  });

  it('measures in content coordinates, so a scrolled view still gets the same row height', async () => {
    const { view } = await open();
    expect(fit(view, { viewBottom: 800, statusTop: 780 })).toBe('48px');
    // scrolled 200px down: the board is 200px higher on screen but the content is unchanged
    expect(fit(view, { viewBottom: 800, statusTop: 780, scrollTop: 200 })).toBe('48px');
    expect(fit(view, { viewBottom: 800, statusTop: 780, scrollTop: 600 })).toBe('48px');
  });

  it('gives the week rows their full height back when the stats are folded', async () => {
    const { view } = await open();
    expect(fit(view, { viewBottom: 800, statusTop: 780 })).toBe('48px');
    (view.contentEl.querySelector('.a-tl-board-collapse') as HTMLElement).click();
    expect(view.contentEl.querySelector('.a-tl-mood-board.is-collapsed')).not.toBeNull();
    expect(fit(view, { viewBottom: 800, statusTop: 780 })).toBe('');
  });

  it('leaves the default height when the board is hidden or the view has no layout', async () => {
    const { view, plugin } = await open();
    // no layout at all (hidden leaf): nothing to measure, no variable
    (view as unknown as { fitCalendar(): void }).fitCalendar();
    expect(view.contentEl.style.getPropertyValue('--a-tl-cal-cell-h')).toBe('');

    expect(fit(view, { viewBottom: 800, statusTop: 780 })).toBe('48px');
    plugin.settings = normalizeSettings({ showMoodBoard: false });
    plugin.emitDataChange();
    expect(view.contentEl.querySelector('.a-tl-mood-board')).toBeNull();
    expect(view.contentEl.style.getPropertyValue('--a-tl-cal-cell-h')).toBe('');
  });
});
