import { ItemView, WorkspaceLeaf, setIcon } from 'obsidian';
import type ATimelinePlugin from '../plugin';
import {
  EMPTY_FILTERS,
  availableTags,
  filterEntries,
  groupEntriesByMonth,
  hasActiveFilters,
  normalizeFilters,
  type TimelineFilters,
  type TimelineGroup,
} from '../timeline-filters';
import { daysBetween, formatIsoForDisplay, relativeDayLabel, todayIso, weekdayName } from '../date-utils';
import { MOOD_OPTIONS, moodColor, moodOption } from '../mood';
import { computeStreak, moodTrend } from '../mood-stats';
import { buildSmoothPath, curvePointAt, railNodeShift, type RailPoint } from '../rail-curve';
import { Dropdown } from '../dropdown';
import type { JournalEntry, MoodScore, ResolvedLanguage } from '../types';

export const VIEW_TYPE_TIMELINE = 'a-timeline-timeline';

const COLLAPSE_STORAGE_KEY = 'a-timeline:timeline-topbar-collapsed';
const VIEW_MODE_STORAGE_KEY = 'a-timeline:timeline-view-mode';

type TimelineViewMode = 'list' | 'timeline';

export class TimelineView extends ItemView {
  private filters: TimelineFilters = { ...EMPTY_FILTERS, moods: [] };
  private limit = 50;
  private searchInput: HTMLInputElement | null = null;
  private searchClearBtn: HTMLButtonElement | null = null;
  private fromInput: HTMLInputElement | null = null;
  private toInput: HTMLInputElement | null = null;
  private tagDropdown: Dropdown | null = null;
  private coverDropdown: Dropdown | null = null;
  private favoriteBtn: HTMLButtonElement | null = null;
  private clearBtn: HTMLButtonElement | null = null;
  private collapseBtn: HTMLButtonElement | null = null;
  private collapsed = false;
  private modeBtn: HTMLButtonElement | null = null;
  private viewMode: TimelineViewMode = 'list';
  private readonly moodButtons = new Map<MoodScore, HTMLButtonElement>();
  private trendEl: HTMLElement | null = null;
  private statsEl: HTMLElement | null = null;
  private listEl: HTMLElement | null = null;
  private unsubscribe: (() => void) | null = null;
  private railCurveFrame: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private renderedLanguage: ResolvedLanguage | null = null;

  constructor(leaf: WorkspaceLeaf, private readonly plugin: ATimelinePlugin) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE_TIMELINE;
  }

  getDisplayText(): string {
    return this.plugin.t('view.timeline');
  }

  getIcon(): string {
    return 'list';
  }

  async onOpen(): Promise<void> {
    this.limit = this.plugin.settings.timelinePageSize;
    this.contentEl.addClass('a-tl-timeline-view');
    this.contentEl.addClass('a-tl-view');
    this.collapsed = this.readCollapsedPreference();
    this.viewMode = this.readViewMode();
    this.buildLayout();
    this.renderedLanguage = this.plugin.language;
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.scheduleRailCurve());
      this.resizeObserver.observe(this.contentEl);
    }
    this.unsubscribe = this.plugin.onDataChange(() => this.refresh());
    this.refresh();
  }

  async onClose(): Promise<void> {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.tagDropdown?.destroy();
    this.tagDropdown = null;
    this.coverDropdown?.destroy();
    this.coverDropdown = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.railCurveFrame !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.railCurveFrame);
    }
    this.railCurveFrame = null;
  }

  /** Keep only the entries whose day carries this mood (used by the calendar mood board). */
  filterByMood(score: MoodScore): void {
    this.filters = normalizeFilters({ ...this.filters, moods: [score] });
    this.resetLimit();
    this.syncControls();
    this.renderList();
  }

  private resetLimit(): void {
    this.limit = this.plugin.settings.timelinePageSize;
  }

  private resetFilters(): void {
    this.filters = normalizeFilters({ ...EMPTY_FILTERS, moods: [] });
    this.resetLimit();
    this.syncControls();
    this.renderList();
  }

  private buildLayout(): void {
    const root = this.contentEl;
    this.tagDropdown?.destroy();
    this.tagDropdown = null;
    this.coverDropdown?.destroy();
    this.coverDropdown = null;
    root.empty();

    const topbar = root.createDiv({ cls: 'a-tl-tl-topbar' });

    const header = topbar.createDiv({ cls: 'a-tl-timeline-header' });
    const heading = header.createDiv({ cls: 'a-tl-tl-heading' });
    const titleRow = heading.createDiv({ cls: 'a-tl-tl-title-row' });
    const titleIcon = titleRow.createSpan({ cls: 'a-tl-tl-title-icon' });
    setIcon(titleIcon, 'list');
    titleRow.createEl('h2', { cls: 'a-tl-timeline-title', text: this.plugin.t('timeline.title') });

    const collapsedHint = header.createDiv({ cls: 'a-tl-tl-collapsed-hint' });
    const hintIcon = collapsedHint.createSpan({ cls: 'a-tl-btn-icon' });
    setIcon(hintIcon, 'list-filter');
    collapsedHint.createSpan({ text: this.plugin.t('timeline.collapsedHint') });

    const actions = header.createDiv({ cls: 'a-tl-tl-actions' });
    const recordLabel = this.plugin.t('timeline.recordMood');
    const recordBtn = actions.createEl('button', {
      cls: 'a-tl-icon-btn a-tl-record-mood-btn',
      attr: { type: 'button', 'aria-label': recordLabel, title: recordLabel },
    });
    setIcon(recordBtn, 'smile-plus');
    recordBtn.addEventListener('click', () => this.plugin.openMoodModal(todayIso()));

    this.modeBtn = actions.createEl('button', {
      cls: 'a-tl-icon-btn a-tl-mode-btn',
      attr: { type: 'button' },
    });
    this.modeBtn.addEventListener('click', () => {
      this.setViewMode(this.viewMode === 'list' ? 'timeline' : 'list');
    });

    this.collapseBtn = actions.createEl('button', {
      cls: 'a-tl-collapse-btn a-tl-icon-btn',
      attr: { type: 'button' },
    });
    this.collapseBtn.addEventListener('click', () => this.setCollapsed(!this.collapsed));

    this.statsEl = topbar.createDiv({ cls: 'a-tl-timeline-summary' });

    const collapsible = topbar.createDiv({ cls: 'a-tl-tl-collapsible' });
    this.trendEl = collapsible.createDiv({ cls: 'a-tl-mood-trend' });

    const filterBox = collapsible.createDiv({ cls: 'a-tl-filters' });
    const searchWrap = filterBox.createDiv({ cls: 'a-tl-search-wrap' });
    const searchIcon = searchWrap.createSpan({ cls: 'a-tl-search-icon' });
    setIcon(searchIcon, 'search');
    this.searchInput = searchWrap.createEl('input', {
      cls: 'a-tl-search',
      attr: { type: 'search', placeholder: this.plugin.t('timeline.searchPlaceholder') },
    });
    this.searchInput.addEventListener('input', () => {
      this.filters = normalizeFilters({ ...this.filters, query: this.searchInput?.value ?? '' });
      this.resetLimit();
      this.renderList();
    });
    this.searchClearBtn = searchWrap.createEl('button', {
      cls: 'a-tl-search-clear',
      attr: { type: 'button', 'aria-label': this.plugin.t('timeline.clearSearch') },
    });
    setIcon(this.searchClearBtn, 'x');
    this.searchClearBtn.addEventListener('click', () => {
      this.filters = normalizeFilters({ ...this.filters, query: '' });
      if (this.searchInput) this.searchInput.value = '';
      this.resetLimit();
      this.syncControls();
      this.renderList();
    });

    const dateRow = filterBox.createDiv({ cls: 'a-tl-filter-row' });

    const fromField = dateRow.createDiv({ cls: 'a-tl-field' });
    const fromIcon = fromField.createSpan({ cls: 'a-tl-field-icon' });
    setIcon(fromIcon, 'calendar');
    fromField.createSpan({ cls: 'a-tl-filter-label', text: this.plugin.t('timeline.from') });
    this.fromInput = fromField.createEl('input', {
      cls: 'a-tl-date-input',
      attr: { type: 'date', 'aria-label': this.plugin.t('timeline.from') },
    });
    this.fromInput.addEventListener('change', () => {
      this.filters = normalizeFilters({ ...this.filters, from: this.fromInput?.value ?? '' });
      this.resetLimit();
      this.renderList();
    });

    const toField = dateRow.createDiv({ cls: 'a-tl-field' });
    const toIcon = toField.createSpan({ cls: 'a-tl-field-icon' });
    setIcon(toIcon, 'calendar');
    toField.createSpan({ cls: 'a-tl-filter-label', text: this.plugin.t('timeline.to') });
    this.toInput = toField.createEl('input', {
      cls: 'a-tl-date-input',
      attr: { type: 'date', 'aria-label': this.plugin.t('timeline.to') },
    });
    this.toInput.addEventListener('change', () => {
      this.filters = normalizeFilters({ ...this.filters, to: this.toInput?.value ?? '' });
      this.resetLimit();
      this.renderList();
    });

    this.tagDropdown = new Dropdown(dateRow, {
      ariaLabel: this.plugin.t('timeline.tagAll'),
      options: [{ value: '', label: this.plugin.t('timeline.tagAll'), icon: 'tags' }],
      value: this.filters.tag,
      onChange: (value) => {
        this.filters = normalizeFilters({ ...this.filters, tag: value });
        this.resetLimit();
        this.renderList();
      },
    });

    this.coverDropdown = new Dropdown(dateRow, {
      ariaLabel: this.plugin.t('timeline.coverAll'),
      options: [
        { value: 'any', label: this.plugin.t('timeline.coverAll'), icon: 'layers' },
        { value: 'with', label: this.plugin.t('timeline.coverWith'), icon: 'image' },
        { value: 'without', label: this.plugin.t('timeline.coverWithout'), icon: 'image-off' },
      ],
      value: this.filters.cover,
      onChange: (value) => {
        this.filters = normalizeFilters({
          ...this.filters,
          cover: value === 'with' || value === 'without' ? value : 'any',
        });
        this.resetLimit();
        this.renderList();
      },
    });

    const moodRow = filterBox.createDiv({ cls: 'a-tl-filter-row a-tl-mood-filter' });
    this.moodButtons.clear();
    for (const option of MOOD_OPTIONS) {
      const btn = moodRow.createEl('button', {
        cls: 'a-tl-mood-chip',
        attr: { type: 'button' },
      });
      // the dot makes the chip double as a legend, so the configured colour is visible at rest
      btn.createSpan({ cls: 'a-tl-mood-chip-dot' });
      btn.createSpan({ cls: 'a-tl-mood-chip-label', text: option.emoji + ' ' + this.plugin.t(option.labelKey) });
      btn.setCssProps({ '--a-tl-mood-color': moodColor(option.score, this.plugin.settings.moodColors) });
      btn.addEventListener('click', () => {
        const active = this.filters.moods.includes(option.score);
        const moods = active
          ? this.filters.moods.filter((score) => score !== option.score)
          : [...this.filters.moods, option.score];
        this.filters = normalizeFilters({ ...this.filters, moods });
        this.resetLimit();
        this.syncControls();
        this.renderList();
      });
      this.moodButtons.set(option.score, btn);
    }

    this.favoriteBtn = moodRow.createEl('button', {
      cls: 'a-tl-favorite-toggle',
      attr: { type: 'button' },
    });
    const favIcon = this.favoriteBtn.createSpan({ cls: 'a-tl-btn-icon' });
    setIcon(favIcon, 'star');
    this.favoriteBtn.createSpan({ text: this.plugin.t('timeline.favoriteOnly') });
    this.favoriteBtn.addEventListener('click', () => {
      this.filters = normalizeFilters({ ...this.filters, favoriteOnly: !this.filters.favoriteOnly });
      this.resetLimit();
      this.syncControls();
      this.renderList();
    });

    this.clearBtn = moodRow.createEl('button', {
      cls: 'a-tl-clear-btn',
      attr: { type: 'button' },
    });
    const clearIcon = this.clearBtn.createSpan({ cls: 'a-tl-btn-icon' });
    setIcon(clearIcon, 'x');
    this.clearBtn.createSpan({ text: this.plugin.t('timeline.clear') });
    this.clearBtn.addEventListener('click', () => this.resetFilters());

    this.listEl = root.createDiv({ cls: 'a-tl-timeline-list' });
    this.listEl.setAttribute('role', 'list');
    this.listEl.setAttribute('aria-label', this.plugin.t('timeline.listAria'));
    this.applyCollapsedState();
    this.applyModeState();
  }

  private readViewMode(): TimelineViewMode {
    try {
      return window.localStorage.getItem(VIEW_MODE_STORAGE_KEY) === 'timeline' ? 'timeline' : 'list';
    } catch {
      return 'list';
    }
  }

  private writeViewMode(): void {
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, this.viewMode);
    } catch {
      /* restricted storage: keep the in-memory state only */
    }
  }

  private setViewMode(mode: TimelineViewMode): void {
    if (this.viewMode === mode) return;
    this.viewMode = mode;
    this.writeViewMode();
    this.applyModeState();
    this.renderList();
  }

  private applyModeState(): void {
    this.contentEl.classList.toggle('is-timeline-mode', this.viewMode === 'timeline');
    if (!this.modeBtn) return;
    const timelineMode = this.viewMode === 'timeline';
    const label = this.plugin.t(timelineMode ? 'timeline.switchToList' : 'timeline.switchToTimeline');
    this.modeBtn.setAttribute('aria-label', label);
    this.modeBtn.setAttribute('title', label);
    this.modeBtn.setAttribute('aria-pressed', timelineMode ? 'true' : 'false');
    setIcon(this.modeBtn, timelineMode ? 'layout-list' : 'git-commit-vertical');
  }

  private readCollapsedPreference(): boolean {
    try {
      return window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  private writeCollapsedPreference(): void {
    try {
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, this.collapsed ? '1' : '0');
    } catch {
      /* restricted storage: keep the in-memory state only */
    }
  }

  private setCollapsed(collapsed: boolean): void {
    this.collapsed = collapsed;
    this.applyCollapsedState();
    this.writeCollapsedPreference();
  }

  private applyCollapsedState(): void {
    this.contentEl.classList.toggle('is-topbar-collapsed', this.collapsed);
    if (!this.collapseBtn) return;
    const label = this.plugin.t(this.collapsed ? 'timeline.expand' : 'timeline.collapse');
    this.collapseBtn.setAttribute('aria-label', label);
    this.collapseBtn.setAttribute('title', label);
    this.collapseBtn.setAttribute('aria-expanded', this.collapsed ? 'false' : 'true');
    setIcon(this.collapseBtn, this.collapsed ? 'chevron-down' : 'chevron-up');
  }

  /**
   * The filter chips are built once in buildLayout(), so their colours have to be re-applied
   * whenever the mood colours change (otherwise they keep the colour from when the view opened).
   */
  private syncMoodColors(): void {
    const colors = this.plugin.settings.moodColors;
    for (const [score, btn] of this.moodButtons) {
      const color = moodColor(score, colors);
      btn.setCssProps({ '--a-tl-mood-color': color });
      const dot = btn.querySelector('.a-tl-mood-chip-dot') as HTMLElement | null;
      if (dot) dot.setCssStyles({ backgroundColor: color });
    }
  }
  private refresh(): void {
    // Static labels (title, filter captions, placeholders) are built once — rebuild them
    // when the interface language changed since the last render.
    if (this.renderedLanguage !== this.plugin.language) {
      this.buildLayout();
      this.renderedLanguage = this.plugin.language;
    }
    this.syncMoodColors();
    this.fillTagOptions();
    this.syncControls();
    this.renderTrend();
    this.renderList();
  }

  private updateChrome(): void {
    const active = hasActiveFilters(this.filters);
    if (this.clearBtn) this.clearBtn.classList.toggle('is-hidden', !active);
    if (this.searchClearBtn) this.searchClearBtn.classList.toggle('is-hidden', this.filters.query.length === 0);
  }

  private syncControls(): void {
    if (this.searchInput) this.searchInput.value = this.filters.query;
    if (this.fromInput) this.fromInput.value = this.filters.from;
    if (this.toInput) this.toInput.value = this.filters.to;
    this.coverDropdown?.setValue(this.filters.cover);
    if (this.favoriteBtn) this.favoriteBtn.classList.toggle('is-active', this.filters.favoriteOnly);
    for (const [score, btn] of this.moodButtons) {
      btn.classList.toggle('is-active', this.filters.moods.includes(score));
    }
    if (this.tagDropdown) {
      const wanted = this.filters.tag.toLowerCase();
      const match = this.tagDropdown.getOptions().find((option) => option.value.toLowerCase() === wanted);
      this.tagDropdown.setValue(match ? match.value : '');
      if (!match && this.filters.tag) {
        this.filters = { ...this.filters, tag: '' };
      }
    }
  }

  private fillTagOptions(): void {
    const dropdown = this.tagDropdown;
    if (!dropdown) return;
    const current = this.filters.tag;
    const tags = availableTags(this.plugin.index.all());
    dropdown.setOptions([
      { value: '', label: this.plugin.t('timeline.tagAll'), icon: 'tags' },
      ...tags.map((tag) => ({ value: tag, label: '#' + tag, icon: 'tag' })),
    ]);
    const match = tags.find((tag) => tag.toLowerCase() === current.toLowerCase());
    dropdown.setValue(match ?? '');
    if (current && !match) this.filters = { ...this.filters, tag: '' };
  }

  private renderTrend(): void {
    const el = this.trendEl;
    if (!el) return;
    const lang = this.plugin.language;
    const today = todayIso();
    const points = moodTrend(this.plugin.moods.exportRecords(), today, 7);
    const noneLabel = this.plugin.t('timeline.trendNone');

    el.empty();
    el.createDiv({ cls: 'a-tl-trend-label', text: this.plugin.t('timeline.trendTitle') });
    const days = el.createDiv({ cls: 'a-tl-trend-days' });
    for (const point of points) {
      const mood = this.plugin.moods.getRecord(point.date);
      const moodText = mood ? this.plugin.moodLabel(mood.score) : noneLabel;
      const day = days.createEl('button', {
        cls: 'a-tl-trend-day',
        attr: {
          type: 'button',
          'aria-label': this.plugin.t('timeline.trendAria', { date: point.date, mood: moodText }),
          title: this.plugin.t('timeline.trendAria', { date: point.date, mood: moodText }),
        },
      });
      if (point.date === today) day.addClass('is-today');
      if (mood) {
        day.addClass('has-mood');
        day.setCssProps({ '--a-tl-mood-color': moodColor(mood.score, this.plugin.settings.moodColors) });
      }
      // The 7-day strip uses short English weekday names (Mon/Tue/…) in every language:
      // they stay readable in the narrow vertical label.
      day.createSpan({ cls: 'a-tl-trend-weekday', text: weekdayName(point.date, 'en') });
      day.createSpan({ cls: 'a-tl-trend-dot', text: mood ? moodOption(mood.score).emoji : '' });
      day.addEventListener('click', () => this.plugin.openMoodModal(point.date));
    }
  }

  private renderList(): void {
    const list = this.listEl;
    if (!list) return;
    this.updateChrome();
    const lang = this.plugin.language;
    const all = this.plugin.index.all();
    const filtered = filterEntries(all, this.filters, (date) => this.plugin.moods.getRecord(date));
    this.renderStats(filtered.length, all.length);

    list.empty();
    if (filtered.length === 0) {
      const active = hasActiveFilters(this.filters);
      const empty = list.createDiv({ cls: 'a-tl-empty' });
      const iconWrap = empty.createDiv({ cls: 'a-tl-empty-icon' });
      setIcon(iconWrap, active ? 'search-x' : 'notebook-pen');
      empty.createDiv({ cls: 'a-tl-empty-title', text: this.plugin.t('timeline.empty') });
      empty.createDiv({ cls: 'a-tl-empty-hint', text: this.plugin.t('timeline.emptyHint') });
      const action = empty.createEl('button', {
        cls: 'a-tl-empty-action a-tl-btn a-tl-btn-ghost',
        text: active ? this.plugin.t('timeline.clear') : this.plugin.t('timeline.recordMood'),
        attr: { type: 'button' },
      });
      action.addEventListener('click', () => {
        if (active) this.resetFilters();
        else this.plugin.openMoodModal(todayIso());
      });
      return;
    }

    const visible = filtered.slice(0, this.limit);
    const groups = groupEntriesByMonth(visible, lang);
    const today = todayIso();
    if (this.viewMode === 'timeline') {
      this.renderRailList(list, groups, today);
    } else {
      for (const group of groups) {
        const section = list.createDiv({ cls: 'a-tl-group' });
        const groupHeader = section.createDiv({ cls: 'a-tl-group-header' });
        groupHeader.createDiv({ cls: 'a-tl-group-title', text: group.label });
        groupHeader.createDiv({
          cls: 'a-tl-group-count',
          text: this.plugin.t('timeline.groupCount', { count: group.entries.length }),
        });
        for (const entry of group.entries) section.appendChild(this.renderCard(entry, today));
      }
    }
    if (filtered.length > visible.length) {
      const more = list.createEl('button', {
        cls: 'a-tl-load-more',
        text: this.plugin.t('timeline.loadMore', { count: filtered.length - visible.length }),
        attr: { type: 'button' },
      });
      more.addEventListener('click', () => {
        this.limit += this.plugin.settings.timelinePageSize;
        this.renderList();
      });
    }
  }

  private scheduleRailCurve(): void {
    if (typeof requestAnimationFrame !== 'function') {
      this.drawRailCurve();
      return;
    }
    if (this.railCurveFrame !== null) cancelAnimationFrame(this.railCurveFrame);
    this.railCurveFrame = requestAnimationFrame(() => {
      this.railCurveFrame = null;
      this.drawRailCurve();
    });
  }

  private drawRailCurve(): void {
    const rail = this.listEl?.querySelector('.a-tl-timeline-rail') as HTMLElement | null;
    if (!rail) return;
    const railRect = rail.getBoundingClientRect();
    const width = rail.clientWidth || railRect.width;
    const height = railRect.height;
    if (!width || !height) return; // no layout yet (e.g. jsdom)

    const nodes = rail.querySelectorAll<HTMLElement>('.a-tl-rail-node');
    if (nodes.length === 0) return;
    const nodePoints: RailPoint[] = [];
    nodes.forEach((el) => {
      const r = el.getBoundingClientRect();
      nodePoints.push({
        x: r.left - railRect.left + r.width / 2,
        y: r.top - railRect.top + r.height / 2,
      });
    });
    // The curve is anchored on the nodes only — month/gap pills follow the curve instead of
    // pinning it to the centre.
    const curvePoints: RailPoint[] = [
      { x: nodePoints[0].x, y: 0 },
      ...nodePoints,
      { x: nodePoints[nodePoints.length - 1].x, y: height },
    ];
    const d = buildSmoothPath(curvePoints);
    if (!d) return;

    let svg = rail.querySelector('.a-tl-rail-curve') as SVGSVGElement | null;
    if (!svg) {
      svg = rail.createSvg('svg', 'a-tl-rail-curve');
      svg.setAttribute('aria-hidden', 'true');
      rail.insertBefore(svg, rail.firstChild);
    }
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    let path = svg.querySelector('path');
    if (!path) {
      path = svg.createSvg('path');
      svg.appendChild(path);
    }
    path.setAttribute('d', d);

    // Slide the month / gap pills onto the curve.
    const labels = rail.querySelectorAll<HTMLElement>('.a-tl-rail-month-label, .a-tl-rail-gap-label');
    labels.forEach((label) => label.setCssProps({ '--a-tl-label-shift': '' }));
    labels.forEach((label) => {
      const r = label.getBoundingClientRect();
      const y = r.top - railRect.top + r.height / 2;
      const layoutCenter = r.left - railRect.left + r.width / 2;
      const shift = curvePointAt(curvePoints, y).x - layoutCenter;
      label.setCssProps({ '--a-tl-label-shift': shift.toFixed(1) + 'px' });
    });
  }

  private renderRailList(list: HTMLElement, groups: TimelineGroup[], today: string): void {
    const rail = list.createDiv({ cls: 'a-tl-timeline-rail' });
    rail.setAttribute('aria-label', this.plugin.t('timeline.timelineAria'));
    const maxWords = Math.max(1, ...groups.flatMap((group) => group.entries.map((entry) => entry.wordCount)));
    for (const group of groups) {
      const section = rail.createDiv({ cls: 'a-tl-rail-group' });
      const monthRow = section.createDiv({ cls: 'a-tl-rail-month' });
      const monthLabel = monthRow.createDiv({ cls: 'a-tl-rail-month-label' });
      const monthDot = monthLabel.createSpan({ cls: 'a-tl-rail-month-dot' });
      setIcon(monthDot, 'calendar-range');
      monthLabel.createSpan({ text: group.label });
      monthLabel.createSpan({
        cls: 'a-tl-group-count',
        text: this.plugin.t('timeline.groupCount', { count: group.entries.length }),
      });

      group.entries.forEach((entry, index) => {
        if (index > 0) {
          const gap = daysBetween(group.entries[index - 1].date, entry.date);
          if (gap >= 2) {
            const gapRow = section.createDiv({ cls: 'a-tl-rail-gap' });
            const gapLabel = gapRow.createSpan({ cls: 'a-tl-rail-gap-label' });
            gapLabel.createSpan({ cls: 'a-tl-rail-gap-dot' });
            gapLabel.createSpan({ text: this.plugin.t('timeline.gapDays', { days: gap }) });
          }
        }
        section.appendChild(
          this.renderRailItem(entry, today, index % 2 === 0 ? 'is-right' : 'is-left', maxWords),
        );
      });
    }
    this.scheduleRailCurve();
  }

  private renderRailItem(
    entry: JournalEntry,
    today: string,
    side: 'is-left' | 'is-right',
    maxWords: number,
  ): HTMLElement {
    const lang = this.plugin.language;
    const item = createDiv({ cls: 'a-tl-rail-item ' + side });
    item.setAttribute('role', 'listitem');
    item.setAttribute('data-date', entry.date);
    if (entry.date === today) item.addClass('is-today');

    const axis = item.createDiv({ cls: 'a-tl-rail-axis' });
    const node = axis.createSpan({ cls: 'a-tl-rail-node' });
    node.setCssProps({ '--a-tl-node-shift': railNodeShift(entry.wordCount, maxWords, side) + 'px' });
    const mood = this.plugin.moods.getRecord(entry.date);
    if (mood) {
      node.addClass('has-mood');
      node.setCssProps({ '--a-tl-mood-color': moodColor(mood.score, this.plugin.settings.moodColors) });
    }

    const content = item.createDiv({ cls: 'a-tl-rail-content' });
    const head = content.createDiv({ cls: 'a-tl-rail-head' });
    head.createSpan({ cls: 'a-tl-rail-date', text: formatIsoForDisplay(entry.date, lang) });
    head.createSpan({ cls: 'a-tl-rail-weekday', text: weekdayName(entry.date, lang) });
    const relative = relativeDayLabel(entry.date, today, lang);
    if (relative) head.createSpan({ cls: 'a-tl-rail-relative', text: relative });

    const card = this.renderCard(entry, today);
    card.addClass('a-tl-card--rail');
    content.appendChild(card);
    return item;
  }

  private renderStats(filteredCount: number, totalCount: number): void {
    if (!this.statsEl) return;
    this.statsEl.empty();
    const count = hasActiveFilters(this.filters) ? filteredCount : totalCount;
    this.statsEl.createSpan({ cls: 'a-tl-count', text: this.plugin.t('timeline.count', { count }) });
    const streak = computeStreak(this.plugin.moods.exportRecords(), todayIso());
    if (streak > 0) {
      this.statsEl.createSpan({ cls: 'a-tl-streak', text: this.plugin.t('timeline.streak', { days: streak }) });
    }
  }

  private renderCard(entry: JournalEntry, today: string): HTMLElement {
    const settings = this.plugin.settings;
    const lang = this.plugin.language;
    const card = createDiv({ cls: 'a-tl-card' });
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'link');
    card.setAttribute('aria-label', entry.title + ' — ' + this.plugin.t('timeline.openHint'));

    const dateCol = card.createDiv({ cls: 'a-tl-card-date' });
    dateCol.createDiv({ cls: 'a-tl-card-day', text: String(Number(entry.date.slice(8, 10))) });
    dateCol.createDiv({ cls: 'a-tl-card-weekday', text: weekdayName(entry.date, lang) });
    const relative = relativeDayLabel(entry.date, today, lang);
    if (relative) dateCol.createDiv({ cls: 'a-tl-card-relative', text: relative });

    const body = card.createDiv({ cls: 'a-tl-card-body' });
    const titleRow = body.createDiv({ cls: 'a-tl-card-title-row' });
    titleRow.createDiv({ cls: 'a-tl-card-title', text: entry.title });
    if (entry.favorite) {
      const star = titleRow.createSpan({
        cls: 'a-tl-card-fav',
        attr: { 'aria-label': this.plugin.t('timeline.favoriteMark') },
      });
      setIcon(star, 'star');
    }
    if (settings.showExcerpt && entry.excerpt) {
      body.createDiv({ cls: 'a-tl-card-excerpt', text: entry.excerpt });
    }

    const meta = body.createDiv({ cls: 'a-tl-card-meta' });
    const mood = this.plugin.moods.getRecord(entry.date);
    if (mood) {
      const option = moodOption(mood.score);
      const pill = meta.createSpan({ cls: 'a-tl-mood-pill' });
      pill.setCssProps({ '--a-tl-mood-color': moodColor(mood.score, this.plugin.settings.moodColors) });
      const dot = pill.createSpan({ cls: 'a-tl-mood-dot' });
      dot.setCssStyles({ backgroundColor: moodColor(mood.score, this.plugin.settings.moodColors) });
      pill.createSpan({ text: option.emoji + ' ' + this.plugin.t(option.labelKey) });
    }
    for (const tag of entry.tags) {
      meta.createSpan({ cls: 'a-tl-tag', text: '#' + tag });
    }
    meta.createSpan({ cls: 'a-tl-words', text: this.plugin.t('timeline.words', { count: entry.wordCount }) });

    if (settings.showCover && entry.cover) {
      const url = this.plugin.resolveCoverUrl(entry);
      if (url) {
        const coverWrap = card.createDiv({ cls: 'a-tl-card-cover-wrap' });
        const img = coverWrap.createEl('img', {
          cls: 'a-tl-card-cover',
          attr: { src: url, alt: '', loading: 'lazy' },
        });
        img.loading = 'lazy';
      }
    }

    const open = (): void => void this.plugin.openEntry(entry);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });
    return card;
  }
}
