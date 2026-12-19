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
    onDataChange: () => () => undefined,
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
