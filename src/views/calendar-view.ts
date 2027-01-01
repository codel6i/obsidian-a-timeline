import { ItemView, WorkspaceLeaf, setIcon } from 'obsidian';
import type ATimelinePlugin from '../plugin';
import { buildMonthGrid, weekdayHeaders, type CalendarCell } from '../calendar-grid';
import {
  addDaysIso,
  formatIsoForDisplay,
  formatMonthTitle,
  pad2,
  shiftMonth,
  todayIso,
  weekdayIndex,
} from '../date-utils';
import { MOOD_OPTIONS, moodColor, moodOption } from '../mood';
import { Dropdown } from '../dropdown';
import { renderMoodFace } from '../mood-faces';
import {
  MOOD_RANGE_KEYS,
  buildMoodBoard,
  filterMoodRecords,
  isMoodRangeKey,
  moodLabelOptions,
  resolveMoodRange,
  type MoodRangeKey,
} from '../mood-board';
import type { JournalEntry, MoodScore, ResolvedLanguage } from '../types';

const RANGE_ICONS: Record<MoodRangeKey, string> = {
  month: 'calendar',
  '30d': 'calendar-days',
  '90d': 'calendar-days',
  year: 'calendar-range',
  all: 'infinity',
};

const RANGE_LABEL_KEYS: Record<MoodRangeKey, string> = {
  month: 'moodBoard.rangeMonth',
  '30d': 'moodBoard.range30',
  '90d': 'moodBoard.range90',
  year: 'moodBoard.rangeYear',
  all: 'moodBoard.rangeAll',
};

export const VIEW_TYPE_CALENDAR = 'a-timeline-calendar';

export class CalendarView extends ItemView {
  private year: number;
  private month: number;
  private focusDateKey: string | null = null;
  private unsubscribe: (() => void) | null = null;
  private boardRange: MoodRangeKey = 'month';
  private boardLabel = '';
  private boardDropdowns: Dropdown[] = [];

  constructor(leaf: WorkspaceLeaf, private readonly plugin: ATimelinePlugin) {
    super(leaf);
    const now = new Date();
    this.year = now.getFullYear();
    this.month = now.getMonth();
    this.focusDateKey = todayIso(now);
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
    this.contentEl.addClass('a-tl-view');
    this.unsubscribe = this.plugin.onDataChange(() => this.render());
    this.render();
  }

  async onClose(): Promise<void> {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.destroyBoardDropdowns();
  }

  private destroyBoardDropdowns(): void {
    for (const dropdown of this.boardDropdowns) dropdown.destroy();
    this.boardDropdowns = [];
  }

  private goMonth(delta: number): void {
    const next = shiftMonth(this.year, this.month, delta);
    this.year = next.year;
    this.month = next.month;
    this.focusDateKey = `${this.year}-${pad2(this.month + 1)}-01`;
    this.render();
  }

  private goToday(): void {
    const now = new Date();
    this.year = now.getFullYear();
    this.month = now.getMonth();
    this.focusDateKey = todayIso(now);
    this.render();
    const todayCell = this.contentEl.querySelector(
      '[data-date="' + this.focusDateKey + '"]',
    ) as HTMLElement | null;
    if (todayCell) {
      todayCell.addClass('is-today-pulse');
      window.setTimeout(() => todayCell.removeClass('is-today-pulse'), 900);
    }
  }

  private goToDate(date: string): void {
    this.year = Number(date.slice(0, 4));
    this.month = Number(date.slice(5, 7)) - 1;
    this.focusDateKey = date;
    this.render();
  }

  private focusDate(date: string): void {
    this.goToDate(date);
    const target = this.contentEl.querySelector('[data-date="' + date + '"]') as HTMLElement | null;
    target?.focus();
  }

  private render(): void {
    const root = this.contentEl;
    this.destroyBoardDropdowns();
    root.empty();

    const lang = this.plugin.language;
    const settings = this.plugin.settings;
    const today = todayIso();

    this.renderHeader(root, lang);
    this.renderSummary(root);

    const weekdays = root.createDiv({ cls: 'a-tl-cal-weekdays' });
    for (const label of weekdayHeaders(settings.weekStart, lang)) {
      weekdays.createDiv({ cls: 'a-tl-cal-weekday', text: label });
    }

    const monthKey = `${this.year}-${pad2(this.month + 1)}`;
    const cells = buildMonthGrid(this.year, this.month, settings.weekStart, today);
    let tabbableDate: string | null =
      this.focusDateKey && this.focusDateKey.slice(0, 7) === monthKey ? this.focusDateKey : null;
    if (!tabbableDate) {
      tabbableDate = today.slice(0, 7) === monthKey ? today : (cells.find((cell) => cell.inMonth)?.date ?? null);
    }

    const grid = root.createDiv({ cls: 'a-tl-cal-grid' });
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', formatMonthTitle(this.year, this.month, lang));
    for (const cell of cells) {
      grid.appendChild(this.renderCell(cell, lang, tabbableDate));
    }

    root.createDiv({ cls: 'a-tl-cal-hint', text: this.plugin.t('cal.hint') });
    this.renderMoodBoard(root, today);
    this.renderOnThisDay(root, today, lang);
  }

  private renderHeader(root: HTMLElement, lang: ResolvedLanguage): void {
    const toolbar = root.createDiv({ cls: 'a-tl-cal-toolbar' });
    const nav = toolbar.createDiv({ cls: 'a-tl-cal-nav' });
    const prev = nav.createEl('button', {
      cls: 'a-tl-icon-btn a-tl-cal-prev',
      attr: { type: 'button', 'aria-label': this.plugin.t('cal.prev') },
    });
    setIcon(prev, 'chevron-left');
    prev.addEventListener('click', () => this.goMonth(-1));
    nav.createDiv({ cls: 'a-tl-cal-title', text: formatMonthTitle(this.year, this.month, lang) });
    const next = nav.createEl('button', {
      cls: 'a-tl-icon-btn a-tl-cal-next',
      attr: { type: 'button', 'aria-label': this.plugin.t('cal.next') },
    });
    setIcon(next, 'chevron-right');
    next.addEventListener('click', () => this.goMonth(1));

    const actions = toolbar.createDiv({ cls: 'a-tl-cal-actions' });
    const todayTooltip = this.plugin.t('cal.todayTooltip', {
      date: formatIsoForDisplay(todayIso(), lang),
    });
    const todayBtn = actions.createEl('button', {
      cls: 'a-tl-icon-btn a-tl-today-btn',
      attr: { type: 'button', 'aria-label': todayTooltip, title: todayTooltip },
    });
    setIcon(todayBtn, 'calendar-check');
    todayBtn.addEventListener('click', () => this.goToday());
    const boardLabel = this.plugin.t(this.plugin.settings.showMoodBoard ? 'moodBoard.hide' : 'moodBoard.show');
    const boardBtn = actions.createEl('button', {
      cls: 'a-tl-icon-btn a-tl-mood-board-btn' + (this.plugin.settings.showMoodBoard ? ' is-active' : ''),
      attr: {
        type: 'button',
        'aria-label': boardLabel,
        title: boardLabel,
        'aria-pressed': this.plugin.settings.showMoodBoard ? 'true' : 'false',
      },
    });
    setIcon(boardBtn, 'chart-column');
    boardBtn.addEventListener('click', () => {
      void this.plugin.saveSettings({ showMoodBoard: !this.plugin.settings.showMoodBoard });
    });
    const timelineLabel = this.plugin.t('cal.timeline');
    const timelineBtn = actions.createEl('button', {
      cls: 'a-tl-icon-btn a-tl-open-timeline-btn',
      attr: { type: 'button', 'aria-label': timelineLabel, title: timelineLabel },
    });
    setIcon(timelineBtn, 'list');
    timelineBtn.addEventListener('click', () => void this.plugin.openTimeline());
  }

  private renderSummary(root: HTMLElement): void {
    const monthKey = `${this.year}-${pad2(this.month + 1)}`;
    let entries = 0;
    for (const date of this.plugin.index.dates()) {
      if (date.startsWith(monthKey)) entries += this.plugin.index.getByDate(date).length;
    }
    let moodDays = 0;
    for (const date of Object.keys(this.plugin.moods.exportRecords())) {
      if (date.startsWith(monthKey)) moodDays += 1;
    }

    const summary = root.createDiv({ cls: 'a-tl-cal-summary' });
    summary.createSpan({
      cls: 'a-tl-cal-month-count',
      text: this.plugin.t('cal.monthSummary', { entries, moods: moodDays }),
    });
    const legend = summary.createDiv({ cls: 'a-tl-cal-legend' });
    for (const option of MOOD_OPTIONS) {
      const label = this.plugin.t(option.labelKey);
      const item = legend.createSpan({
        cls: 'a-tl-cal-legend-item',
        attr: { 'aria-label': label, title: label },
      });
      const dot = item.createSpan({ cls: 'a-tl-legend-dot' });
      dot.setCssStyles({ backgroundColor: moodColor(option.score, this.plugin.settings.moodColors) });
    }
  }

  private handleCellKeydown(event: KeyboardEvent, cell: CalendarCell): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!cell.inMonth) this.goToDate(cell.date);
      else void this.plugin.handleDateClick(cell.date);
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      event.preventDefault();
      this.plugin.openMoodModal(cell.date);
      return;
    }
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      const delta = event.key === 'PageUp' ? -1 : 1;
      const next = shiftMonth(this.year, this.month, delta);
      this.year = next.year;
      this.month = next.month;
      this.focusDateKey = `${this.year}-${pad2(this.month + 1)}-01`;
      this.render();
      const target = this.contentEl.querySelector(
        '[data-date="' + this.focusDateKey + '"]',
      ) as HTMLElement | null;
      target?.focus();
      return;
    }
    let delta = 0;
    if (event.key === 'ArrowLeft') delta = -1;
    else if (event.key === 'ArrowRight') delta = 1;
    else if (event.key === 'ArrowUp') delta = -7;
    else if (event.key === 'ArrowDown') delta = 7;
    else return;
    event.preventDefault();
    this.focusDate(addDaysIso(cell.date, delta));
  }

  private renderCell(cell: CalendarCell, lang: ResolvedLanguage, tabbableDate: string | null): HTMLElement {
    const settings = this.plugin.settings;
    const entries = this.plugin.index.getByDate(cell.date);
    const mood = this.plugin.moods.getRecord(cell.date);
    const el = createDiv({ cls: 'a-tl-cal-cell' });
    if (!cell.inMonth) el.addClass('is-outside');
    if (cell.isToday) el.addClass('is-today');
    if (entries.length > 0) el.addClass('has-entry');
    if (mood) el.addClass('has-mood');
    if (cell.inMonth && isWeekend(cell.date)) el.addClass('is-weekend');

    const primary: JournalEntry | undefined = entries[0];
    if (settings.showCover && primary?.cover) {
      const url = this.plugin.resolveCoverUrl(primary);
      if (url) {
        el.addClass('has-cover');
        el.setCssStyles({ backgroundImage: 'url("' + url.replace(/"/g, '%22') + '")' });
      }
    }

    el.createDiv({ cls: 'a-tl-cal-day', text: String(cell.day) });

    if (mood && settings.showCalendarMood) {
      const moodLabel = this.plugin.t('cal.moodTooltip') + ': ' + this.plugin.moodLabel(mood.score);
      if (settings.moodMarkerStyle === 'bar') {
        const bar = el.createDiv({ cls: 'a-tl-cal-mood-bar' });
        bar.setCssStyles({ backgroundColor: moodColor(mood.score, settings.moodColors) });
        bar.setAttribute('aria-label', moodLabel);
      } else {
        const dot = el.createDiv({ cls: 'a-tl-cal-mood-dot' });
        dot.setCssStyles({ backgroundColor: moodColor(mood.score, settings.moodColors) });
        dot.setAttribute('aria-label', moodLabel);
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
      attr: {
        type: 'button',
        'aria-label': mood ? this.plugin.t('cal.editMoodTooltip') : this.plugin.t('cal.moodTooltip'),
      },
    });
    setIcon(moodBtn, mood ? 'pencil' : 'plus');
    moodBtn.addEventListener('click', (event: MouseEvent) => {
      event.stopPropagation();
      this.plugin.openMoodModal(cell.date);
    });

    const separator = lang === 'zh' ? '，' : ', ';
    const ariaParts: string[] = [formatIsoForDisplay(cell.date, lang)];
    if (cell.isToday) ariaParts.push(this.plugin.t('cal.today'));
    if (entries.length > 0) ariaParts.push(this.plugin.t('cal.cellAria', { count: entries.length }));
    if (mood) ariaParts.push(this.plugin.t('cal.moodAria', { mood: this.plugin.moodLabel(mood.score) }));
    el.setAttribute('aria-label', ariaParts.join(separator));
    el.setAttribute('role', 'gridcell');
    el.setAttribute('data-date', cell.date);
    el.setAttribute('tabindex', cell.date === tabbableDate ? '0' : '-1');

    el.addEventListener('click', () => {
      if (!cell.inMonth) {
        this.goToDate(cell.date);
        return;
      }
      this.focusDateKey = cell.date;
      void this.plugin.handleDateClick(cell.date);
    });
    el.addEventListener('keydown', (event: KeyboardEvent) => this.handleCellKeydown(event, cell));
    return el;
  }

  /**
   * Mood stats board under the calendar: range + label dropdowns, three metrics,
   * a five-segment share bar and one row per mood level. Every colour comes from
   * `settings.moodColors`, so changing the mood colours repaints the board.
   */
  private renderMoodBoard(root: HTMLElement, today: string): void {
    const settings = this.plugin.settings;
    if (!settings.showMoodBoard) return;
    const t = (key: string, vars?: Record<string, string | number>): string => this.plugin.t(key, vars);
    const records = this.plugin.moods.exportRecords();
    const colors = settings.moodColors;

    const section = root.createDiv({ cls: 'a-tl-mood-board' });
    const toggleLabel = t('moodBoard.hide');
    const heading = section.createEl('button', {
      cls: 'a-tl-section-title a-tl-board-heading',
      attr: { type: 'button', 'aria-label': toggleLabel, title: toggleLabel, 'aria-expanded': 'true' },
    });
    const headingIcon = heading.createSpan({ cls: 'a-tl-section-icon' });
    setIcon(headingIcon, 'chart-column');
    heading.createSpan({ text: t('moodBoard.title') });
    const headingChevron = heading.createSpan({ cls: 'a-tl-board-chevron' });
    setIcon(headingChevron, 'chevron-up');
    heading.addEventListener('click', () => {
      void this.plugin.saveSettings({ showMoodBoard: false });
    });

    const bounds = resolveMoodRange(this.boardRange, { today, year: this.year, month: this.month });
    const labelOptions = moodLabelOptions(records, bounds);
    if (this.boardLabel && !labelOptions.some((item) => item.label.toLowerCase() === this.boardLabel.toLowerCase())) {
      this.boardLabel = '';
    }
    const allDays = Object.keys(filterMoodRecords(records, bounds, '')).length;

    const controls = section.createDiv({ cls: 'a-tl-board-controls' });
    this.boardDropdowns.push(
      new Dropdown(controls, {
        ariaLabel: t('moodBoard.range'),
        value: this.boardRange,
        options: MOOD_RANGE_KEYS.map((key) => ({
          value: key,
          label: t(RANGE_LABEL_KEYS[key]),
          icon: RANGE_ICONS[key],
        })),
        onChange: (value) => {
          if (!isMoodRangeKey(value) || value === this.boardRange) return;
          this.boardRange = value;
          this.render();
        },
      }),
    );
    this.boardDropdowns.push(
      new Dropdown(controls, {
        ariaLabel: t('moodBoard.label'),
        value: this.boardLabel,
        options: [
          { value: '', label: t('moodBoard.allLabels'), icon: 'tags', meta: String(allDays) },
          ...labelOptions.map((item) => ({
            value: item.label,
            label: '#' + item.label,
            icon: 'hash',
            meta: String(item.days),
          })),
        ],
        onChange: (value) => {
          if (value === this.boardLabel) return;
          this.boardLabel = value;
          this.render();
        },
      }),
    );

    const board = buildMoodBoard(records, {
      range: this.boardRange,
      label: this.boardLabel,
      today,
      year: this.year,
      month: this.month,
    });

    if (board.days === 0) {
      const empty = section.createDiv({ cls: 'a-tl-board-empty' });
      const icon = empty.createDiv({ cls: 'a-tl-board-empty-icon' });
      setIcon(icon, 'chart-column');
      empty.createDiv({ cls: 'a-tl-board-empty-title', text: t('moodBoard.empty') });
      empty.createDiv({ cls: 'a-tl-board-empty-hint', text: t('moodBoard.emptyHint') });
      return;
    }

    const metrics = section.createDiv({ cls: 'a-tl-board-metrics' });
    const metric = (labelKey: string): HTMLElement => {
      const card = metrics.createDiv({ cls: 'a-tl-board-metric' });
      card.createDiv({ cls: 'a-tl-board-metric-label', text: t(labelKey) });
      return card.createDiv({ cls: 'a-tl-board-metric-value' });
    };
    const unit = t('moodBoard.daysUnit');
    const daysValue = metric('moodBoard.days');
    daysValue.createSpan({ text: String(board.days) });
    daysValue.createSpan({ cls: 'a-tl-board-metric-unit', text: unit });
    const averageValue = metric('moodBoard.average');
    renderMoodFace(averageValue, board.averageScore, 'a-tl-board-face').setCssStyles({
      color: moodColor(board.averageScore, colors),
    });
    averageValue.createSpan({ text: board.averageText });
    const streakValue = metric('moodBoard.streak');
    streakValue.createSpan({ text: String(board.streak) });
    streakValue.createSpan({ cls: 'a-tl-board-metric-unit', text: unit });

    const share = section.createDiv({ cls: 'a-tl-board-share' });
    share.setAttribute('aria-label', t('moodBoard.share'));
    for (const row of board.rows) {
      if (row.count === 0) continue;
      const segment = share.createDiv({ cls: 'a-tl-board-share-seg' });
      segment.setCssStyles({ flexGrow: String(row.count), backgroundColor: moodColor(row.score, colors) });
      segment.title = t('moodBoard.rowAria', {
        mood: this.plugin.moodLabel(row.score),
        days: row.count,
        percent: row.percent,
      });
    }

    const rows = section.createDiv({ cls: 'a-tl-board-rows' });
    for (const row of board.rows) {
      const option = moodOption(row.score);
      const color = moodColor(row.score, colors);
      const label = t('moodBoard.rowAria', {
        mood: t(option.labelKey),
        days: row.count,
        percent: row.percent,
      });
      const item = rows.createEl('button', {
        cls: 'a-tl-board-row',
        attr: { type: 'button', 'aria-label': label, title: label },
      });
      renderMoodFace(item, row.score, 'a-tl-board-face').setCssStyles({ color });
      item.createSpan({ cls: 'a-tl-board-name', text: t(option.labelKey) });
      const track = item.createDiv({ cls: 'a-tl-board-track' });
      const fill = track.createDiv({ cls: 'a-tl-board-fill' });
      fill.setCssStyles({
        width: (board.maxCount > 0 ? (row.count / board.maxCount) * 100 : 0).toFixed(2) + '%',
        backgroundColor: color,
      });
      item.createSpan({ cls: 'a-tl-board-days', text: row.count + ' ' + unit });
      item.createSpan({ cls: 'a-tl-board-percent', text: row.percent + '%' });
      item.addEventListener('click', () => {
        void this.plugin.openTimelineFilteredByMood(row.score);
      });
    }

    const hint = section.createDiv({ cls: 'a-tl-board-hint' });
    const hintIcon = hint.createSpan({ cls: 'a-tl-board-hint-icon' });
    setIcon(hintIcon, 'mouse-pointer-click');
    hint.createSpan({ text: t('moodBoard.filterHint') });
  }

  private renderOnThisDay(root: HTMLElement, today: string, lang: ResolvedLanguage): void {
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
    const heading = section.createDiv({ cls: 'a-tl-section-title' });
    const headingIcon = heading.createSpan({ cls: 'a-tl-section-icon' });
    setIcon(headingIcon, 'history');
    heading.createSpan({ text: this.plugin.t('cal.onThisDay') });

    for (const { date, entry } of matches.slice(0, 6)) {
      const row = section.createDiv({ cls: 'a-tl-on-this-day-row' });
      row.setAttribute('tabindex', '0');
      row.setAttribute('role', 'link');
      row.createSpan({ cls: 'a-tl-on-this-day-year', text: String(date.slice(0, 4)) });
      const body = row.createDiv({ cls: 'a-tl-on-this-day-body' });
      body.createDiv({ cls: 'a-tl-on-this-day-title', text: entry.title });
      if (entry.excerpt) body.createDiv({ cls: 'a-tl-on-this-day-text', text: entry.excerpt });
      const arrow = row.createSpan({ cls: 'a-tl-on-this-day-arrow' });
      setIcon(arrow, 'chevron-right');
      const open = (): void => void this.plugin.openEntry(entry);
      row.addEventListener('click', open);
      row.addEventListener('keydown', (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      });
    }
  }
}

function isWeekend(iso: string): boolean {
  const day = weekdayIndex(iso);
  return day === 0 || day === 6;
}
