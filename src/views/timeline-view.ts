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
} from '../timeline-filters';
import { relativeDayLabel, todayIso, weekdayName } from '../date-utils';
import { MOOD_OPTIONS, moodColor, moodOption } from '../mood';
import { computeStreak } from '../mood-stats';
import type { JournalEntry, MoodScore } from '../types';

export const VIEW_TYPE_TIMELINE = 'a-timeline-timeline';

export class TimelineView extends ItemView {
  private filters: TimelineFilters = { ...EMPTY_FILTERS, moods: [] };
  private limit = 50;
  private searchInput: HTMLInputElement | null = null;
  private fromInput: HTMLInputElement | null = null;
  private toInput: HTMLInputElement | null = null;
  private tagSelect: HTMLSelectElement | null = null;
  private coverSelect: HTMLSelectElement | null = null;
  private favoriteBtn: HTMLButtonElement | null = null;
  private readonly moodButtons = new Map<MoodScore, HTMLButtonElement>();
  private statsEl: HTMLElement | null = null;
  private listEl: HTMLElement | null = null;
  private unsubscribe: (() => void) | null = null;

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
    this.buildLayout();
    this.unsubscribe = this.plugin.onDataChange(() => this.refresh());
    this.refresh();
  }

  async onClose(): Promise<void> {
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  private resetLimit(): void {
    this.limit = this.plugin.settings.timelinePageSize;
  }

  private buildLayout(): void {
    const root = this.contentEl;
    root.empty();

    const header = root.createDiv({ cls: 'a-tl-timeline-header' });
    header.createEl('h2', { cls: 'a-tl-timeline-title', text: this.plugin.t('timeline.title') });
    const recordBtn = header.createEl('button', {
      cls: 'a-tl-primary-btn',
      text: this.plugin.t('timeline.recordMood'),
      attr: { type: 'button' },
    });
    recordBtn.addEventListener('click', () => this.plugin.openMoodModal(todayIso()));

    const filterBox = root.createDiv({ cls: 'a-tl-filters' });
    this.searchInput = filterBox.createEl('input', {
      cls: 'a-tl-search',
      attr: { type: 'search', placeholder: this.plugin.t('timeline.searchPlaceholder') },
    });
    this.searchInput.addEventListener('input', () => {
      this.filters = normalizeFilters({ ...this.filters, query: this.searchInput?.value ?? '' });
      this.resetLimit();
      this.renderList();
    });

    const dateRow = filterBox.createDiv({ cls: 'a-tl-filter-row' });
    dateRow.createSpan({ cls: 'a-tl-filter-label', text: this.plugin.t('timeline.from') });
    this.fromInput = dateRow.createEl('input', {
      cls: 'a-tl-date-input',
      attr: { type: 'date', 'aria-label': this.plugin.t('timeline.from') },
    });
    this.fromInput.addEventListener('change', () => {
      this.filters = normalizeFilters({ ...this.filters, from: this.fromInput?.value ?? '' });
      this.resetLimit();
      this.renderList();
    });
    dateRow.createSpan({ cls: 'a-tl-filter-label', text: this.plugin.t('timeline.to') });
    this.toInput = dateRow.createEl('input', {
      cls: 'a-tl-date-input',
      attr: { type: 'date', 'aria-label': this.plugin.t('timeline.to') },
    });
    this.toInput.addEventListener('change', () => {
      this.filters = normalizeFilters({ ...this.filters, to: this.toInput?.value ?? '' });
      this.resetLimit();
      this.renderList();
    });

    this.tagSelect = dateRow.createEl('select', { cls: 'a-tl-select', attr: { 'aria-label': this.plugin.t('timeline.tagAll') } });
    this.tagSelect.addEventListener('change', () => {
      this.filters = normalizeFilters({ ...this.filters, tag: this.tagSelect?.value ?? '' });
      this.resetLimit();
      this.renderList();
    });

    this.coverSelect = dateRow.createEl('select', { cls: 'a-tl-select', attr: { 'aria-label': this.plugin.t('timeline.coverAll') } });
    this.coverSelect.createEl('option', { value: 'any', text: this.plugin.t('timeline.coverAll') });
    this.coverSelect.createEl('option', { value: 'with', text: this.plugin.t('timeline.coverWith') });
    this.coverSelect.createEl('option', { value: 'without', text: this.plugin.t('timeline.coverWithout') });
    this.coverSelect.addEventListener('change', () => {
      const value = this.coverSelect?.value;
      this.filters = normalizeFilters({
        ...this.filters,
        cover: value === 'with' || value === 'without' ? value : 'any',
      });
      this.resetLimit();
      this.renderList();
    });

    const moodRow = filterBox.createDiv({ cls: 'a-tl-filter-row a-tl-mood-filter' });
    for (const option of MOOD_OPTIONS) {
      const btn = moodRow.createEl('button', {
        cls: 'a-tl-mood-chip',
        text: option.emoji + ' ' + this.plugin.t(option.labelKey),
        attr: { type: 'button' },
      });
      btn.style.setProperty('--a-tl-mood-color', option.color);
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
      text: this.plugin.t('timeline.favoriteOnly'),
      attr: { type: 'button' },
    });
    this.favoriteBtn.addEventListener('click', () => {
      this.filters = normalizeFilters({ ...this.filters, favoriteOnly: !this.filters.favoriteOnly });
      this.resetLimit();
      this.syncControls();
      this.renderList();
    });

    const clearBtn = moodRow.createEl('button', {
      cls: 'a-tl-clear-btn',
      text: this.plugin.t('timeline.clear'),
      attr: { type: 'button' },
    });
    clearBtn.addEventListener('click', () => {
      this.filters = normalizeFilters({ ...EMPTY_FILTERS, moods: [] });
      this.resetLimit();
      this.syncControls();
      this.renderList();
    });

    this.statsEl = root.createDiv({ cls: 'a-tl-timeline-summary' });
    this.listEl = root.createDiv({ cls: 'a-tl-timeline-list' });
  }

  private refresh(): void {
    this.fillTagOptions();
    this.syncControls();
    this.renderList();
  }

  private syncControls(): void {
    if (this.searchInput) this.searchInput.value = this.filters.query;
    if (this.fromInput) this.fromInput.value = this.filters.from;
    if (this.toInput) this.toInput.value = this.filters.to;
    if (this.coverSelect) this.coverSelect.value = this.filters.cover;
    if (this.favoriteBtn) this.favoriteBtn.classList.toggle('is-active', this.filters.favoriteOnly);
    for (const [score, btn] of this.moodButtons) {
      btn.classList.toggle('is-active', this.filters.moods.includes(score));
    }
    if (this.tagSelect) {
      const wanted = this.filters.tag.toLowerCase();
      const match = [...this.tagSelect.options].find((option) => option.value.toLowerCase() === wanted);
      this.tagSelect.value = match ? match.value : '';
      if (!match && this.filters.tag) {
        this.filters = { ...this.filters, tag: '' };
      }
    }
  }

  private fillTagOptions(): void {
    const select = this.tagSelect;
    if (!select) return;
    const current = this.filters.tag;
    const tags = availableTags(this.plugin.index.all());
    select.empty();
    select.createEl('option', { value: '', text: this.plugin.t('timeline.tagAll') });
    for (const tag of tags) select.createEl('option', { value: tag, text: '#' + tag });
    const match = tags.find((tag) => tag.toLowerCase() === current.toLowerCase());
    select.value = match ?? '';
    if (current && !match) this.filters = { ...this.filters, tag: '' };
  }

  private renderList(): void {
    const list = this.listEl;
    if (!list) return;
    const lang = this.plugin.language;
    const all = this.plugin.index.all();
    const filtered = filterEntries(all, this.filters, (date) => this.plugin.moods.getRecord(date));
    this.renderStats(filtered.length, all.length);

    list.empty();
    if (filtered.length === 0) {
      const empty = list.createDiv({ cls: 'a-tl-empty' });
      empty.createDiv({ cls: 'a-tl-empty-title', text: this.plugin.t('timeline.empty') });
      empty.createDiv({ cls: 'a-tl-empty-hint', text: this.plugin.t('timeline.emptyHint') });
      return;
    }

    const visible = filtered.slice(0, this.limit);
    const groups = groupEntriesByMonth(visible, lang);
    const today = todayIso();
    for (const group of groups) {
      const section = list.createDiv({ cls: 'a-tl-group' });
      section.createDiv({ cls: 'a-tl-group-title', text: group.label });
      for (const entry of group.entries) section.appendChild(this.renderCard(entry, today));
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

    const dateCol = card.createDiv({ cls: 'a-tl-card-date' });
    dateCol.createDiv({ cls: 'a-tl-card-day', text: String(Number(entry.date.slice(8, 10))) });
    dateCol.createDiv({ cls: 'a-tl-card-weekday', text: weekdayName(entry.date, lang) });
    const relative = relativeDayLabel(entry.date, today, lang);
    if (relative) dateCol.createDiv({ cls: 'a-tl-card-relative', text: relative });

    if (settings.showCover && entry.cover) {
      const url = this.plugin.resolveCoverUrl(entry);
      if (url) {
        const img = card.createEl('img', { cls: 'a-tl-card-cover', attr: { src: url, alt: '' } });
        img.loading = 'lazy';
      }
    }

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
      const dot = pill.createSpan({ cls: 'a-tl-mood-dot' });
      dot.style.backgroundColor = moodColor(mood.score);
      pill.createSpan({ text: option.emoji + ' ' + this.plugin.t(option.labelKey) });
    }
    for (const tag of entry.tags) {
      meta.createSpan({ cls: 'a-tl-tag', text: '#' + tag });
    }
    meta.createSpan({ cls: 'a-tl-words', text: this.plugin.t('timeline.words', { count: entry.wordCount }) });

    const open = () => void this.plugin.openEntry(entry);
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
