import { ItemView, WorkspaceLeaf, setIcon } from 'obsidian';
import type ATimelinePlugin from '../plugin';
import { buildMonthGrid, weekdayHeaders, type CalendarCell } from '../calendar-grid';
import { formatMonthTitle, shiftMonth, todayIso } from '../date-utils';
import { moodColor } from '../mood';
import type { JournalEntry, ResolvedLanguage } from '../types';

export const VIEW_TYPE_CALENDAR = 'a-timeline-calendar';

export class CalendarView extends ItemView {
  private year: number;
  private month: number;
  private unsubscribe: (() => void) | null = null;

  constructor(leaf: WorkspaceLeaf, private readonly plugin: ATimelinePlugin) {
    super(leaf);
    const now = new Date();
    this.year = now.getFullYear();
    this.month = now.getMonth();
  }

  getViewType(): string {
    return VIEW_TYPE_CALENDAR;
  }

  getDisplayText(): string {
    return this.plugin.t('view.calendar');
  }

  getIcon(): string {
    return 'calendar-range';
  }

  async onOpen(): Promise<void> {
    this.contentEl.addClass('a-tl-calendar-view');
    this.unsubscribe = this.plugin.onDataChange(() => this.render());
    this.render();
  }

  async onClose(): Promise<void> {
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  private goMonth(delta: number): void {
    const next = shiftMonth(this.year, this.month, delta);
    this.year = next.year;
    this.month = next.month;
    this.render();
  }

  private render(): void {
    const root = this.contentEl;
    root.empty();
    const lang = this.plugin.language;
    const settings = this.plugin.settings;
    const today = todayIso();

    const toolbar = root.createDiv({ cls: 'a-tl-cal-toolbar' });
    const nav = toolbar.createDiv({ cls: 'a-tl-cal-nav' });
    const prev = nav.createEl('button', {
      cls: 'a-tl-icon-btn',
      attr: { type: 'button', 'aria-label': this.plugin.t('cal.prev') },
    });
    setIcon(prev, 'chevron-left');
    prev.addEventListener('click', () => this.goMonth(-1));
    nav.createDiv({ cls: 'a-tl-cal-title', text: formatMonthTitle(this.year, this.month, lang) });
    const next = nav.createEl('button', {
      cls: 'a-tl-icon-btn',
      attr: { type: 'button', 'aria-label': this.plugin.t('cal.next') },
    });
    setIcon(next, 'chevron-right');
    next.addEventListener('click', () => this.goMonth(1));

    const todayBtn = toolbar.createEl('button', {
      cls: 'a-tl-text-btn',
      text: this.plugin.t('cal.today'),
      attr: { type: 'button' },
    });
    todayBtn.addEventListener('click', () => {
      const now = new Date();
      this.year = now.getFullYear();
      this.month = now.getMonth();
      this.render();
    });
    const timelineBtn = toolbar.createEl('button', {
      cls: 'a-tl-text-btn',
      text: this.plugin.t('cal.timeline'),
      attr: { type: 'button' },
    });
    timelineBtn.addEventListener('click', () => void this.plugin.openTimeline());

    const weekdays = root.createDiv({ cls: 'a-tl-cal-weekdays' });
    for (const label of weekdayHeaders(settings.weekStart, lang)) {
      weekdays.createDiv({ cls: 'a-tl-cal-weekday', text: label });
    }

    const grid = root.createDiv({ cls: 'a-tl-cal-grid' });
    for (const cell of buildMonthGrid(this.year, this.month, settings.weekStart, today)) {
      grid.appendChild(this.renderCell(cell, lang));
    }

    this.renderOnThisDay(root, today);
  }

  private renderCell(cell: CalendarCell, lang: ResolvedLanguage): HTMLElement {
    const settings = this.plugin.settings;
    const entries = this.plugin.index.getByDate(cell.date);
    const mood = this.plugin.moods.getRecord(cell.date);
    const el = createDiv({ cls: 'a-tl-cal-cell' });
    if (!cell.inMonth) el.addClass('is-outside');
    if (cell.isToday) el.addClass('is-today');
    if (entries.length > 0) el.addClass('has-entry');
    if (mood) el.addClass('has-mood');

    const primary: JournalEntry | undefined = entries[0];
    if (settings.showCover && primary?.cover) {
      const url = this.plugin.resolveCoverUrl(primary);
      if (url) {
        el.addClass('has-cover');
        el.style.backgroundImage = 'url("' + url.replace(/"/g, '%22') + '")';
      }
    }

    el.createDiv({ cls: 'a-tl-cal-day', text: String(cell.day) });

    if (mood && settings.showCalendarMood) {
      if (settings.moodMarkerStyle === 'bar') {
        const bar = el.createDiv({ cls: 'a-tl-cal-mood-bar' });
        bar.style.backgroundColor = moodColor(mood.score);
        bar.setAttribute('aria-label', this.plugin.t('cal.moodTooltip') + ': ' + this.plugin.moodLabel(mood.score));
      } else {
        const dot = el.createDiv({ cls: 'a-tl-cal-mood-dot' });
        dot.style.backgroundColor = moodColor(mood.score);
        dot.setAttribute('aria-label', this.plugin.t('cal.moodTooltip') + ': ' + this.plugin.moodLabel(mood.score));
      }
    }

    if (entries.length > 1 && settings.showNoteCountBadge) {
      el.createDiv({ cls: 'a-tl-cal-count', text: '+' + String(entries.length - 1) });
    }

    if (primary && settings.showExcerpt) {
      el.createDiv({ cls: 'a-tl-cal-entry-title', text: primary.title });
    }

    const moodBtn = el.createEl('button', {
      cls: 'a-tl-cal-mood-btn',
      text: mood ? '✎' : '+',
      attr: {
        type: 'button',
        'aria-label': mood ? this.plugin.t('cal.editMoodTooltip') : this.plugin.t('cal.moodTooltip'),
      },
    });
    moodBtn.addEventListener('click', (event: MouseEvent) => {
      event.stopPropagation();
      this.plugin.openMoodModal(cell.date);
    });

    el.addEventListener('click', () => void this.plugin.handleDateClick(cell.date));
    el.setAttribute('data-date', cell.date);
    return el;
  }

  private renderOnThisDay(root: HTMLElement, today: string): void {
    if (!this.plugin.settings.showOnThisDay) return;
    const monthDay = today.slice(5);
    const currentYear = Number(today.slice(0, 4));
    const matches: { date: string; entry: JournalEntry }[] = [];
    for (const date of this.plugin.index.dates()) {
      if (date.slice(5) !== monthDay) continue;
      if (Number(date.slice(0, 4)) >= currentYear) continue;
      for (const entry of this.plugin.index.getByDate(date)) matches.push({ date, entry });
    }
    if (matches.length === 0) return;
    matches.sort((a, b) => b.date.localeCompare(a.date));
    const section = root.createDiv({ cls: 'a-tl-on-this-day' });
    section.createDiv({ cls: 'a-tl-section-title', text: this.plugin.t('cal.onThisDay') });
    for (const { date, entry } of matches.slice(0, 6)) {
      const row = section.createDiv({ cls: 'a-tl-on-this-day-row' });
      row.createSpan({ cls: 'a-tl-on-this-day-year', text: String(date.slice(0, 4)) });
      row.createSpan({
        cls: 'a-tl-on-this-day-text',
        text: entry.excerpt ? entry.title + ' · ' + entry.excerpt : entry.title,
      });
      row.addEventListener('click', () => void this.plugin.openEntry(entry));
    }
  }
}
