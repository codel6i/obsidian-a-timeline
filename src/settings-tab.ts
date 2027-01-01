import { App, Notice, PluginSettingTab, Setting, setIcon } from 'obsidian';
import type ATimelinePlugin from './plugin';
import type { LanguageSetting, MoodColorMap, MoodMarkerStyle, MoodScore, WeekStart } from './types';
import { DEFAULT_SETTINGS } from './settings';
import { DEFAULT_MOOD_COLORS, MOOD_OPTIONS, moodColor, normalizeHexColor } from './mood';
import { computeStreak } from './mood-stats';
import { Dropdown } from './dropdown';
import { todayIso } from './date-utils';
import { RANDOM_BANNER_VALUE, BUILTIN_BANNERS, BUILTIN_BANNER_PREFIX, builtinBannerUrl } from './builtin-banners';

export class ATimelineSettingTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: ATimelinePlugin) {
    super(app, plugin);
  }

  private static readonly BANNER_GALLERY_KEY = 'a-timeline:settings-banner-gallery-open';

  private readBannerGalleryOpen(): boolean {
    try {
      return window.localStorage.getItem(ATimelineSettingTab.BANNER_GALLERY_KEY) === '1';
    } catch {
      return false;
    }
  }

  private writeBannerGalleryOpen(open: boolean): void {
    try {
      window.localStorage.setItem(ATimelineSettingTab.BANNER_GALLERY_KEY, open ? '1' : '0');
    } catch {
      /* storage unavailable — the gallery just starts collapsed next time */
    }
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass('a-tl-settings');
    const t = (key: string, vars?: Record<string, string | number>): string => this.plugin.t(key, vars);
    const settings = this.plugin.settings;

    const heading = (key: string): void => {
      new Setting(containerEl).setName(t(key)).setHeading();
    };

    // Every choice control in the plugin uses the same dropdown (icon + label + chevron).
    const choice = (
      nameKey: string,
      descKey: string,
      options: Array<{ value: string; label: string; icon: string }>,
      current: string,
      onSelect: (value: string) => Promise<void> | void,
    ): void => {
      const setting = new Setting(containerEl).setName(t(nameKey)).setDesc(t(descKey));
      new Dropdown(setting.controlEl, {
        ariaLabel: t(nameKey),
        options,
        value: current,
        onChange: (value) => {
          if (value === current) return;
          void onSelect(value);
        },
      });
    };
    new Setting(containerEl).setName(t('plugin.name')).setHeading();
    containerEl.createEl('p', { cls: 'setting-item-description a-tl-settings-intro', text: t('settings.intro') });

    heading('settings.general');
    const languageSetting = new Setting(containerEl)
      .setName(t('settings.language'))
      .setDesc(t('settings.languageDesc'));
    new Dropdown(languageSetting.controlEl, {
      ariaLabel: t('settings.language'),
      value: settings.language,
      options: [
        { value: 'auto', label: t('settings.languageAuto'), icon: 'globe' },
        { value: 'zh', label: '简体中文', icon: 'languages' },
        { value: 'en', label: 'English', icon: 'languages' },
      ],
      onChange: (value) => {
        void this.plugin.saveSettings({ language: value as LanguageSetting }).then(() => this.display());
      },
    });
    choice(
      'settings.weekStart',
      'settings.weekStartDesc',
      [
        { value: 'monday', label: t('settings.weekStartMonday'), icon: 'calendar-days' },
        { value: 'sunday', label: t('settings.weekStartSunday'), icon: 'calendar' },
      ],
      settings.weekStart,
      async (value) => {
        if (value === settings.weekStart) return;
        await this.plugin.saveSettings({ weekStart: value as WeekStart });
        this.display();
      },
    );

    heading('settings.journal');
    new Setting(containerEl)
      .setName(t('settings.dailyFolder'))
      .setDesc(t('settings.dailyFolderDesc'))
      .addText((text) => {
        text.setPlaceholder('Timeline/Daily').setValue(settings.dailyFolder);
        text.onChange(async (value) => {
          await this.plugin.saveSettings({ dailyFolder: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.dateFormat'))
      .setDesc(t('settings.dateFormatDesc'))
      .addText((text) => {
        text.setPlaceholder('YYYY-MM-DD').setValue(settings.dateFormat);
        text.onChange(async (value) => {
          await this.plugin.saveSettings({ dateFormat: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.dateField'))
      .setDesc(t('settings.dateFieldDesc'))
      .addText((text) => {
        text.setPlaceholder('date').setValue(settings.dateField);
        text.onChange(async (value) => {
          await this.plugin.saveSettings({ dateField: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.templatePath'))
      .setDesc(t('settings.templatePathDesc'))
      .addText((text) => {
        text.setPlaceholder('Templates/Daily.md').setValue(settings.templatePath);
        text.onChange(async (value) => {
          await this.plugin.saveSettings({ templatePath: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.confirmCreate'))
      .setDesc(t('settings.confirmCreateDesc'))
      .addToggle((toggle) => {
        toggle.setValue(settings.confirmCreate).onChange(async (value) => {
          await this.plugin.saveSettings({ confirmCreate: value });
        });
      });

    heading('settings.banner');
    const bannerSetting = new Setting(containerEl)
      .setName(t('settings.defaultBanner'))
      .setDesc(t('settings.defaultBannerDesc'));
    new Dropdown(bannerSetting.controlEl, {
      ariaLabel: t('settings.defaultBanner'),
      value: settings.defaultBanner,
      // the longest option is a full sentence — keep the control a third of its natural width
      widthRatio: 1 / 3,
      options: [
        { value: '', label: t('banner.none'), icon: 'circle-off' },
        { value: RANDOM_BANNER_VALUE, label: t('settings.defaultBannerRandom'), icon: 'shuffle' },
        ...BUILTIN_BANNERS.map((banner) => ({
          value: BUILTIN_BANNER_PREFIX + banner.id,
          label: t(banner.labelKey),
          icon: 'image',
        })),
      ],
      onChange: (value) => {
        void this.plugin.saveSettings({ defaultBanner: value });
      },
    });

    // 28 thumbnails would otherwise push every setting below it off the screen.
    const gallery = containerEl.createEl('details', { cls: 'a-tl-banner-details' });
    gallery.open = this.readBannerGalleryOpen();
    const summary = gallery.createEl('summary', { cls: 'a-tl-banner-summary' });
    const summaryIcon = summary.createSpan({ cls: 'a-tl-banner-summary-icon' });
    setIcon(summaryIcon, 'image');
    summary.createSpan({ cls: 'a-tl-banner-summary-title', text: t('settings.bannerGallery') });
    summary.createSpan({ cls: 'a-tl-banner-summary-count', text: String(BUILTIN_BANNERS.length) });
    const summaryChevron = summary.createSpan({ cls: 'a-tl-banner-summary-chevron' });
    setIcon(summaryChevron, 'chevron-down');
    gallery.createDiv({ cls: 'setting-item-description a-tl-banner-summary-desc', text: t('settings.bannerGalleryDesc') });
    const bannerGallery = gallery.createDiv({ cls: 'a-tl-banner-gallery' });
    for (const banner of BUILTIN_BANNERS) {
      const item = bannerGallery.createDiv({ cls: 'a-tl-banner-gallery-item' });
      item.createEl('img', {
        cls: 'a-tl-banner-thumb',
        attr: { src: builtinBannerUrl(BUILTIN_BANNER_PREFIX + banner.id) ?? '', alt: t(banner.labelKey), loading: 'lazy' },
      });
      item.createSpan({ cls: 'a-tl-banner-name', text: t(banner.labelKey) });
      item.createSpan({ cls: 'a-tl-banner-gallery-id', text: BUILTIN_BANNER_PREFIX + banner.id });
    }
    gallery.addEventListener('toggle', () => this.writeBannerGalleryOpen(gallery.open));

    heading('settings.calendar');
    new Setting(containerEl)
      .setName(t('settings.showCalendarMood'))
      .setDesc(t('settings.showCalendarMoodDesc'))
      .addToggle((toggle) => {
        toggle.setValue(settings.showCalendarMood).onChange(async (value) => {
          await this.plugin.saveSettings({ showCalendarMood: value });
          this.display();
        });
      });
    new Setting(containerEl)
      .setName(t('settings.showMoodBoard'))
      .setDesc(t('settings.showMoodBoardDesc'))
      .addToggle((toggle) => {
        toggle.setValue(settings.showMoodBoard).onChange(async (value) => {
          await this.plugin.saveSettings({ showMoodBoard: value });
        });
      });
    choice(
      'settings.moodMarkerStyle',
      'settings.moodMarkerStyleDesc',
      [
        { value: 'dot', label: t('settings.moodMarkerDot'), icon: 'circle' },
        { value: 'bar', label: t('settings.moodMarkerBar'), icon: 'minus' },
      ],
      settings.moodMarkerStyle,
      async (value) => {
        if (value === settings.moodMarkerStyle) return;
        await this.plugin.saveSettings({ moodMarkerStyle: value as MoodMarkerStyle });
        this.display();
      },
    );
    new Setting(containerEl)
      .setName(t('settings.showNoteCountBadge'))
      .setDesc(t('settings.showNoteCountBadgeDesc'))
      .addToggle((toggle) => {
        toggle.setValue(settings.showNoteCountBadge).onChange(async (value) => {
          await this.plugin.saveSettings({ showNoteCountBadge: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.showOnThisDay'))
      .setDesc(t('settings.showOnThisDayDesc'))
      .addToggle((toggle) => {
        toggle.setValue(settings.showOnThisDay).onChange(async (value) => {
          await this.plugin.saveSettings({ showOnThisDay: value });
        });
      });

    heading('settings.timeline');
    new Setting(containerEl)
      .setName(t('settings.showExcerpt'))
      .setDesc(t('settings.showExcerptDesc'))
      .addToggle((toggle) => {
        toggle.setValue(settings.showExcerpt).onChange(async (value) => {
          await this.plugin.saveSettings({ showExcerpt: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.showCover'))
      .setDesc(t('settings.showCoverDesc'))
      .addToggle((toggle) => {
        toggle.setValue(settings.showCover).onChange(async (value) => {
          await this.plugin.saveSettings({ showCover: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.pageSize'))
      .setDesc(t('settings.pageSizeDesc'))
      .addSlider((slider) => {
        slider
          .setLimits(10, 200, 10)
          .setValue(settings.timelinePageSize)
          .setDynamicTooltip()
          .onChange(async (value) => {
            await this.plugin.saveSettings({ timelinePageSize: value });
          });
      });

    heading('settings.data');
    new Setting(containerEl)
      .setName(t('settings.legend'))
      .setDesc(t('settings.legendDesc'));
    const legend = containerEl.createDiv({ cls: 'a-tl-settings-legend' });
    const legendChips = new Map<MoodScore, HTMLElement>();
    for (const option of MOOD_OPTIONS) {
      const chip = legend.createDiv({ cls: 'a-tl-legend-chip' });
      chip.setCssProps({ '--a-tl-mood-color': moodColor(option.score, settings.moodColors) });
      chip.createSpan({ cls: 'a-tl-legend-dot' });
      chip.createSpan({ cls: 'a-tl-legend-label', text: this.plugin.t(option.labelKey) });
      legendChips.set(option.score, chip);
    }
    new Setting(containerEl)
      .setName(t('settings.moodColors'))
      .setDesc(t('settings.moodColorsDesc'));
    const colorEditor = containerEl.createDiv({ cls: 'a-tl-mood-colors' });
    const swatches = new Map<MoodScore, { item: HTMLElement; input: HTMLInputElement; hex: HTMLElement }>();
    // Update the existing nodes in place: re-running display() would rebuild the whole tab and
    // jump the settings pane back to the top after every colour pick.
    const applyMoodColors = (colors: MoodColorMap): void => {
      for (const option of MOOD_OPTIONS) {
        const color = moodColor(option.score, colors);
        legendChips.get(option.score)?.setCssProps({ '--a-tl-mood-color': color });
        const swatch = swatches.get(option.score);
        if (!swatch) continue;
        swatch.item.setCssProps({ '--a-tl-mood-color': color });
        swatch.input.value = color;
        swatch.hex.textContent = color;
      }
    };
    for (const option of MOOD_OPTIONS) {
      const color = moodColor(option.score, settings.moodColors);
      const item = colorEditor.createDiv({ cls: 'a-tl-mood-color-item' });
      item.setCssProps({ '--a-tl-mood-color': color });
      const input = item.createEl('input', {
        cls: 'a-tl-mood-color-input',
        attr: {
          type: 'color',
          value: color,
          'aria-label': t('settings.moodColorAria', { mood: t(option.labelKey) }),
        },
      });
      input.value = color;
      item.createSpan({ cls: 'a-tl-mood-color-label', text: option.emoji + ' ' + t(option.labelKey) });
      const hex = item.createSpan({ cls: 'a-tl-mood-color-hex', text: color });
      swatches.set(option.score, { item, input, hex });
      input.addEventListener('change', () => {
        const next = normalizeHexColor(input.value) ?? DEFAULT_MOOD_COLORS[option.score];
        const colors = { ...this.plugin.settings.moodColors, [option.score]: next };
        void this.plugin
          .saveSettings({ moodColors: colors })
          .then(() => applyMoodColors(this.plugin.settings.moodColors));
      });
    }
    const colorResetRow = containerEl.createDiv({ cls: 'a-tl-mood-colors-reset' });
    const colorResetBtn = colorResetRow.createEl('button', {
      cls: 'a-tl-btn a-tl-btn-ghost',
      text: t('settings.moodColorsReset'),
      attr: { type: 'button' },
    });
    colorResetBtn.addEventListener('click', () => {
      void this.plugin
        .saveSettings({ moodColors: { ...DEFAULT_MOOD_COLORS } })
        .then(() => applyMoodColors(this.plugin.settings.moodColors));
    });
    new Setting(containerEl)
      .setName(t('settings.metadataPath'))
      .setDesc(t('settings.metadataPathDesc'))
      .addText((text) => {
        text.setPlaceholder('Timeline/timeline-metadata.json').setValue(settings.metadataPath);
        text.inputEl.addEventListener('blur', () => {
          void this.plugin.saveSettings({ metadataPath: text.getValue() });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.export'))
      .setDesc(t('settings.exportDesc'))
      .addButton((button) => {
        button.setButtonText(t('settings.exportJson')).onClick(() => void this.plugin.exportMoods('json'));
      })
      .addButton((button) => {
        button.setButtonText(t('settings.exportCsv')).onClick(() => void this.plugin.exportMoods('csv'));
      });
    const fileInput = containerEl.createEl('input', {
      cls: 'a-tl-import-input',
      attr: { type: 'file', accept: '.json,application/json' },
    });
    const importSetting = new Setting(containerEl)
      .setName(t('settings.import'))
      .setDesc(t('settings.importDesc'))
      .addButton((button) => {
        button
          .setButtonText(t('settings.importChoose'))
          .setIcon('upload')
          .onClick(() => fileInput.click());
      });
    const importFile = importSetting.controlEl.createSpan({
      cls: 'a-tl-import-file',
      text: t('settings.importNoFile'),
    });
    const statsSetting = new Setting(containerEl).setName(t('settings.stats'));
    const updateStats = (): void => {
      const records = this.plugin.moods.exportRecords();
      const count = Object.keys(records).length;
      const streak = computeStreak(records, todayIso());
      statsSetting.setDesc(count > 0 ? t('settings.statsValue', { count, streak }) : t('settings.statsEmpty'));
    };
    updateStats();

    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      importFile.textContent = file.name;
      void file.text().then(async (text) => {
        await this.plugin.importMoodBackup(text);
        fileInput.value = '';
        // refresh the counter in place — rebuilding the tab would jump back to the top
        updateStats();
      });
    });

    new Setting(containerEl)
      .setClass('a-tl-settings-reset')
      .setName(t('settings.reset'))
      .setDesc(t('settings.resetDesc'))
      .addButton((button) => {
        button
          .setButtonText(t('settings.resetButton'))
          .setWarning()
          .onClick(async () => {
            await this.plugin.saveSettings({ ...DEFAULT_SETTINGS });
            new Notice(t('settings.resetDone'));
            this.display();
          });
      });
  }
}
