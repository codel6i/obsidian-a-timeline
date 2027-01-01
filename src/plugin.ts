import { Notice, Plugin, TFile, WorkspaceLeaf, normalizePath } from 'obsidian';
import type { JournalEntry, MoodScore, ResolvedLanguage, TimelineSettings } from './types';
import { DEFAULT_SETTINGS, normalizeSettings } from './settings';
import { JournalIndex, frontmatterTagList, mergeMoodTags, parseJournalNote, tagFieldKey, type NoteSource, type ParseOptions } from './note-index';
import { MoodStore, moodOption } from './mood';
import { resolveLanguage, translate } from './i18n';
import { isPathInFolder, parentFolder, relativeToFolder, stripExtension } from './paths';
import { todayIso } from './date-utils';
import { buildDailyNotePath, buildDefaultDailyNoteContent, expandTemplate, withDefaultBanner } from './create-note';
import { moodsToCsv, moodsToJson, parseMoodImport } from './mood-export';
import { downloadText } from './download';
import { CalendarView, VIEW_TYPE_CALENDAR } from './views/calendar-view';
import { TimelineView, VIEW_TYPE_TIMELINE } from './views/timeline-view';
import { MoodModal } from './modals/mood-modal';
import { CreateNoteModal } from './modals/create-note-modal';
import { ATimelineSettingTab } from './settings-tab';
import { findLeafForFile } from './workspace-utils';
import { builtinBannerUrl, resolveDefaultBanner } from './builtin-banners';
import { parseFrontmatter, setFrontmatterField, setFrontmatterList } from './frontmatter';
import { BannerModal } from './modals/banner-modal';

export default class ATimelinePlugin extends Plugin {
  settings: TimelineSettings = { ...DEFAULT_SETTINGS };
  readonly index = new JournalIndex();
  moods!: MoodStore;
  language: ResolvedLanguage = 'zh';

  private readonly dataListeners = new Set<() => void>();
  private readonly pendingPaths = new Set<string>();
  private refreshTimer: number | null = null;
  private scheduledRefresh: number | null = null;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.language = resolveLanguage(this.settings.language, this.navigatorLanguage());
    this.initMoodStore();
    await this.moods.load();

    this.registerView(VIEW_TYPE_CALENDAR, (leaf) => new CalendarView(leaf, this));
    this.registerView(VIEW_TYPE_TIMELINE, (leaf) => new TimelineView(leaf, this));

    this.addRibbonIcon('calendar-range', this.t('ribbon.tooltip'), () => {
      void this.openCalendar();
    });

    this.addCommand({
      id: 'open-calendar',
      name: this.t('cmd.openCalendar'),
      callback: () => void this.openCalendar(),
    });
    this.addCommand({
      id: 'open-timeline',
      name: this.t('cmd.openTimeline'),
      callback: () => void this.openTimeline(),
    });
    this.addCommand({
      id: 'record-mood-today',
      name: this.t('cmd.recordMoodToday'),
      callback: () => this.openMoodModal(todayIso()),
    });
    this.addCommand({
      id: 'create-today-note',
      name: this.t('cmd.createTodayNote'),
      callback: () => void this.createDailyNote(todayIso()),
    });
    this.addCommand({
      id: 'choose-banner',
      name: this.t('cmd.chooseBanner'),
      callback: () => this.chooseBannerForActiveFile(),
    });

    this.addSettingTab(new ATimelineSettingTab(this.app, this));
    this.registerEvent(
      this.app.workspace.on('file-menu', (menu, file) => {
        if (!(file instanceof TFile) || file.extension !== 'md') return;
        menu.addItem((item) => {
          item
            .setTitle(this.t('cmd.chooseBanner'))
            .setIcon('image')
            .onClick(() => this.openBannerModal(file.path));
        });
      }),
    );
    this.registerVaultEvents();

    this.app.workspace.onLayoutReady(() => {
      void this.refreshIndex();
    });
  }

  onunload(): void {
    if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
    if (this.scheduledRefresh !== null) window.clearTimeout(this.scheduledRefresh);
    this.refreshTimer = null;
    this.scheduledRefresh = null;
  }

  // ---------------------------------------------------------------- settings

  async loadSettings(): Promise<void> {
    const raw: unknown = await this.loadData();
    this.settings = normalizeSettings(raw);
  }

  /**
   * `data.json` was changed on disk by something other than this plugin (Sync, a manual edit, …).
   * Reload the settings and repaint the open views so the new colours / options take effect.
   */
  async onExternalSettingsChange(): Promise<void> {
    const previous = this.settings;
    const raw: unknown = await this.loadData();
    const next = normalizeSettings(raw);
    if (JSON.stringify(next) === JSON.stringify(previous)) return;
    this.settings = next;
    this.language = resolveLanguage(next.language, this.navigatorLanguage());
    if (next.metadataPath !== previous.metadataPath) {
      await this.reloadMoodStore();
    }
    this.emitDataChange();
  }
  async saveSettings(patch?: Partial<TimelineSettings>): Promise<void> {
    const previous = this.settings;
    const next = patch ? normalizeSettings({ ...previous, ...patch }) : previous;
    this.settings = next;
    await this.saveData(this.settings);
    this.language = resolveLanguage(next.language, this.navigatorLanguage());
    if (next.metadataPath !== previous.metadataPath) {
      await this.reloadMoodStore();
    }
    if (
      next.dailyFolder !== previous.dailyFolder ||
      next.dateFormat !== previous.dateFormat ||
      next.dateField !== previous.dateField
    ) {
      this.scheduleRefresh();
    }
    this.emitDataChange();
  }

  private navigatorLanguage(): string {
    if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
      return navigator.language;
    }
    return 'zh';
  }

  // ------------------------------------------------------------------- i18n

  t(key: string, vars?: Record<string, string | number>): string {
    return translate(this.language, key, vars);
  }

  moodLabel(score: MoodScore): string {
    return this.t(moodOption(score).labelKey);
  }

  // ------------------------------------------------------------------- mood

  private initMoodStore(): void {
    const adapter = this.app.vault.adapter;
    this.moods = new MoodStore({
      read: async () => {
        const path = normalizePath(this.settings.metadataPath);
        if (!(await adapter.exists(path))) return null;
        return adapter.read(path);
      },
      write: async (text: string) => {
        const path = normalizePath(this.settings.metadataPath);
        const folder = parentFolder(path);
        if (folder) await this.ensureFolder(folder);
        await adapter.write(path, text);
      },
    });
    // (Re)subscribe every time a store is created — reloadMoodStore() replaces it.
    this.moods.onChange(() => this.emitDataChange());
  }

  async reloadMoodStore(): Promise<void> {
    this.initMoodStore();
    await this.moods.load();
  }

  // ------------------------------------------------------------ data change

  onDataChange(listener: () => void): () => void {
    this.dataListeners.add(listener);
    return () => this.dataListeners.delete(listener);
  }

  emitDataChange(): void {
    for (const listener of [...this.dataListeners]) listener();
  }

  // ------------------------------------------------------------ vault index

  private vaultEventsRegistered = false;

  private registerVaultEvents(): void {
    if (this.vaultEventsRegistered) return;
    this.vaultEventsRegistered = true;
    const queue = (file: TFile): void => {
      if (file.extension !== 'md') return;
      this.pendingPaths.add(file.path);
      if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
      this.refreshTimer = window.setTimeout(() => {
        this.refreshTimer = null;
        void this.flushPendingPaths();
      }, 400);
    };
    this.registerEvent(
      this.app.vault.on('create', (file) => {
        if (file instanceof TFile) queue(file);
      }),
    );
    this.registerEvent(
      this.app.vault.on('modify', (file) => {
        if (file instanceof TFile) queue(file);
      }),
    );
    this.registerEvent(
      this.app.vault.on('delete', (file) => {
        if (file instanceof TFile) {
          if (this.index.removePath(file.path)) this.emitDataChange();
        }
      }),
    );
    this.registerEvent(
      this.app.vault.on('rename', (file, oldPath) => {
        if (this.index.removePath(oldPath)) this.emitDataChange();
        if (file instanceof TFile) queue(file);
      }),
    );
  }

  private async flushPendingPaths(): Promise<void> {
    const paths = [...this.pendingPaths];
    this.pendingPaths.clear();
    for (const path of paths) {
      const abstractFile = this.app.vault.getAbstractFileByPath(path);
      if (abstractFile instanceof TFile) await this.reindexFile(abstractFile);
      else if (this.index.removePath(path)) this.emitDataChange();
    }
  }

  private parseOptions(): ParseOptions {
    return { dateFormat: this.settings.dateFormat, dateField: this.settings.dateField };
  }

  async refreshIndex(): Promise<void> {
    const files = this.app.vault
      .getMarkdownFiles()
      .filter((file) => isPathInFolder(file.path, this.settings.dailyFolder));
    const sources: NoteSource[] = [];
    for (const file of files) {
      try {
        const content = await this.app.vault.cachedRead(file);
        sources.push({
          path: file.path,
          basename: file.basename,
          content,
          mtime: file.stat.mtime,
          relativePath: stripExtension(relativeToFolder(file.path, this.settings.dailyFolder)),
        });
      } catch (error) {
        console.error('[A Timeline] failed to read', file.path, error);
      }
    }
    this.index.rebuild(sources, this.parseOptions());
    this.emitDataChange();
  }

  scheduleRefresh(): void {
    if (this.scheduledRefresh !== null) window.clearTimeout(this.scheduledRefresh);
    this.scheduledRefresh = window.setTimeout(() => {
      this.scheduledRefresh = null;
      void this.refreshIndex();
    }, 600);
  }

  private async reindexFile(file: TFile): Promise<void> {
    if (!isPathInFolder(file.path, this.settings.dailyFolder)) {
      if (this.index.removePath(file.path)) this.emitDataChange();
      return;
    }
    try {
      const content = await this.app.vault.cachedRead(file);
      const source: NoteSource = {
        path: file.path,
        basename: file.basename,
        content,
        mtime: file.stat.mtime,
        relativePath: stripExtension(relativeToFolder(file.path, this.settings.dailyFolder)),
      };
      const entry = parseJournalNote(source, this.parseOptions());
      if (entry) this.index.upsert(entry);
      else this.index.removePath(file.path);
      this.emitDataChange();
    } catch (error) {
      console.error('[A Timeline] failed to reindex', file.path, error);
    }
  }

  // ------------------------------------------------------------------- files

  async ensureFolder(folder: string): Promise<void> {
    const normalized = normalizePath(folder).replace(/^\/+|\/+$/g, '');
    if (!normalized || normalized === '.') return;
    const parts = normalized.split('/');
    let current = '';
    for (const part of parts) {
      current = current ? current + '/' + part : part;
      if (this.app.vault.getAbstractFileByPath(current)) continue;
      try {
        await this.app.vault.createFolder(current);
      } catch (error) {
        if (!this.app.vault.getAbstractFileByPath(current)) throw error;
      }
    }
  }

  resolveCoverUrl(entry: JournalEntry): string | null {
    const cover = entry.cover;
    if (!cover) return null;
    const builtin = builtinBannerUrl(cover);
    if (builtin) return builtin;
    if (/^https?:\/\//i.test(cover)) return cover;
    try {
      const file = this.app.metadataCache.getFirstLinkpathDest(cover, entry.path);
      if (!file) return null;
      return this.app.vault.adapter.getResourcePath(file.path);
    } catch (error) {
      console.error('[A Timeline] failed to resolve cover', cover, error);
      return null;
    }
  }

  async openFile(file: TFile): Promise<void> {
    // If the note is already open in some leaf, bring that leaf forward instead of
    // opening a second tab for the same file.
    const existing = findLeafForFile(this.app.workspace.getLeavesOfType('markdown'), file.path);
    if (existing) {
      await this.app.workspace.revealLeaf(existing);
      return;
    }
    const leaf = this.app.workspace.getLeaf('tab');
    await leaf.openFile(file);
  }

  async openEntry(entry: JournalEntry): Promise<void> {
    const file = this.app.vault.getAbstractFileByPath(entry.path);
    if (file instanceof TFile) await this.openFile(file);
  }

  async handleDateClick(date: string): Promise<void> {
    const entries = this.index.getByDate(date);
    if (entries.length > 0) {
      await this.openEntry(entries[0]);
      return;
    }
    if (this.settings.confirmCreate) {
      new CreateNoteModal(this.app, this, date).open();
    } else {
      await this.createDailyNote(date);
    }
  }

  async createDailyNote(date: string): Promise<TFile | null> {
    const path = normalizePath(buildDailyNotePath(this.settings.dailyFolder, this.settings.dateFormat, date));
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof TFile) {
      await this.openFile(existing);
      return existing;
    }
    try {
      const folder = parentFolder(path);
      if (folder) await this.ensureFolder(folder);
      let content = buildDefaultDailyNoteContent(date);
      if (this.settings.templatePath) {
        const templateFile = this.app.vault.getAbstractFileByPath(normalizePath(this.settings.templatePath));
        if (templateFile instanceof TFile) {
          content = expandTemplate(await this.app.vault.cachedRead(templateFile), date, date);
        }
      }
      // A template filled from a file may not carry a banner field — add the configured one.
      content = withDefaultBanner(content, resolveDefaultBanner(this.settings.defaultBanner));
      const file = await this.app.vault.create(path, content);
      await this.reindexFile(file);
      new Notice(this.t('notice.noteCreated', { path: file.path }));
      await this.openFile(file);
      return file;
    } catch (error) {
      console.error('[A Timeline] failed to create daily note', error);
      new Notice(this.t('notice.createFailed', { error: String(error) }));
      return null;
    }
  }

  // ------------------------------------------------------------------ views

  async openCalendar(): Promise<void> {
    const leaf = await this.ensureLeaf(VIEW_TYPE_CALENDAR, 'right');
    if (leaf) await this.app.workspace.revealLeaf(leaf);
  }

  async openTimeline(): Promise<void> {
    const leaf = await this.ensureLeaf(VIEW_TYPE_TIMELINE, 'tab');
    if (leaf) await this.app.workspace.revealLeaf(leaf);
  }

  /** Open the timeline showing only the entries of one mood level (mood board rows). */
  async openTimelineFilteredByMood(score: MoodScore): Promise<void> {
    const leaf = await this.ensureLeaf(VIEW_TYPE_TIMELINE, 'tab');
    if (!leaf) return;
    await this.app.workspace.revealLeaf(leaf);
    const view = leaf.view;
    if (view instanceof TimelineView) view.filterByMood(score);
  }

  private async ensureLeaf(type: string, location: 'right' | 'tab'): Promise<WorkspaceLeaf | null> {
    const existing = this.app.workspace.getLeavesOfType(type)[0];
    if (existing) return existing;
    let leaf: WorkspaceLeaf | null;
    if (location === 'right') {
      leaf = this.app.workspace.getRightLeaf(false);
      if (!leaf) return null;
    } else {
      leaf = this.app.workspace.getLeaf('tab');
    }
    await leaf.setViewState({ type, active: true });
    return leaf;
  }

  openMoodModal(date: string): void {
    new MoodModal(this.app, this, date).open();
  }

  // ------------------------------------------------------------------ banner

  chooseBannerForActiveFile(): void {
    const file = this.app.workspace.getActiveFile();
    if (!file) {
      new Notice(this.t('banner.noActiveNote'));
      return;
    }
    this.openBannerModal(file.path);
  }

  openBannerModal(path: string): void {
    new BannerModal(this.app, this, path).open();
  }

  /**
   * Mirror a mood record's labels into that day's note `tags` frontmatter, so the labels
   * (工作 / 学习 / 朋友 …) also show up in the note's Properties → tags list.
   * Labels removed from the mood record are dropped again; unrelated note tags stay.
   */
  async syncMoodLabelsToNote(date: string, previousLabels: string[], nextLabels: string[]): Promise<boolean> {
    const candidates = this.index.getByDate(date);
    if (candidates.length === 0) return false;
    // Multiple notes can share a date — prefer the one currently open in the editor.
    const activePath = this.app.workspace.getActiveFile()?.path;
    const entry = (activePath ? candidates.find((candidate) => candidate.path === activePath) : undefined) ?? candidates[0];
    const file = this.app.vault.getAbstractFileByPath(entry.path);
    if (!(file instanceof TFile)) return false;
    try {
      const content = await this.app.vault.read(file);
      const frontmatter = parseFrontmatter(content);
      const existing = frontmatterTagList(frontmatter.tags ?? frontmatter.tag);
      const next = mergeMoodTags(existing, previousLabels, nextLabels);
      const unchanged =
        existing.length === next.length && existing.every((tag, i) => tag.toLowerCase() === next[i].toLowerCase());
      if (unchanged) return false;
      const updated = setFrontmatterList(content, tagFieldKey(frontmatter), next);
      if (updated === content) return false;
      await this.app.vault.modify(file, updated);
      await this.reindexFile(file);
      return true;
    } catch (error) {
      console.error('[A Timeline] failed to sync mood labels to note tags', entry.path, error);
      return false;
    }
  }

  /** Write (or remove) the `banner` frontmatter field of a note and reindex it. */
  async setEntryBanner(path: string, banner: string | null): Promise<boolean> {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) return false;
    const content = await this.app.vault.read(file);
    const next = setFrontmatterField(content, 'banner', banner);
    if (next === content) return false;
    await this.app.vault.modify(file, next);
    await this.reindexFile(file);
    return true;
  }

  // --------------------------------------------------------------- mood data

  async exportMoods(format: 'json' | 'csv'): Promise<void> {
    const records = this.moods.exportRecords();
    if (Object.keys(records).length === 0) {
      new Notice(this.t('notice.noMoodRecords'));
      return;
    }
    const filename = format === 'json' ? 'a-timeline-moods.json' : 'a-timeline-moods.csv';
    const payload = format === 'json' ? moodsToJson(records) : moodsToCsv(records);
    downloadText(filename, payload, format === 'json' ? 'application/json' : 'text/csv');
    new Notice(this.t('notice.exported', { file: filename }));
  }

  async importMoodBackup(text: string): Promise<void> {
    const result = parseMoodImport(text);
    if (!result.ok) {
      new Notice(this.t('settings.importFailed', { error: result.error }));
      return;
    }
    try {
      const summary = await this.moods.importRecords(result.records, 'merge');
      new Notice(this.t('settings.importDone', { count: summary.imported }));
    } catch (error) {
      new Notice(this.t('settings.importFailed', { error: String(error) }));
    }
  }
}
