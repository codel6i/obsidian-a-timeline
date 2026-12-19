import { App, PluginSettingTab, Setting } from 'obsidian';
import type ATimelinePlugin from './plugin';
import type { LanguageSetting, MoodMarkerStyle, WeekStart } from './types';
import { computeStreak } from './mood-stats';
import { todayIso } from './date-utils';

export class ATimelineSettingTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: ATimelinePlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    const t = (key: string, vars?: Record<string, string | number>): string => this.plugin.t(key, vars);

    containerEl.createEl('h2', { text: t('plugin.name') });

    containerEl.createEl('h3', { text: t('settings.general') });
    new Setting(containerEl)
      .setName(t('settings.language'))
      .setDesc(t('settings.languageDesc'))
      .addDropdown((dropdown) => {
        dropdown
          .addOption('auto', t('settings.languageAuto'))
          .addOption('zh', '简体中文')
          .addOption('en', 'English')
          .setValue(this.plugin.settings.language)
          .onChange(async (value) => {
            await this.plugin.saveSettings({ language: value as LanguageSetting });
            this.display();
          });
      });
    new Setting(containerEl)
      .setName(t('settings.weekStart'))
      .setDesc(t('settings.weekStartDesc'))
      .addDropdown((dropdown) => {
        dropdown
          .addOption('monday', t('settings.weekStartMonday'))
          .addOption('sunday', t('settings.weekStartSunday'))
          .setValue(this.plugin.settings.weekStart)
          .onChange(async (value) => {
            await this.plugin.saveSettings({ weekStart: value as WeekStart });
          });
      });

    containerEl.createEl('h3', { text: t('settings.journal') });
    new Setting(containerEl)
      .setName(t('settings.dailyFolder'))
      .setDesc(t('settings.dailyFolderDesc'))
      .addText((text) => {
        text.setPlaceholder('Timeline/Daily').setValue(this.plugin.settings.dailyFolder);
        text.onChange(async (value) => {
          await this.plugin.saveSettings({ dailyFolder: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.dateFormat'))
      .setDesc(t('settings.dateFormatDesc'))
      .addText((text) => {
        text.setPlaceholder('YYYY-MM-DD').setValue(this.plugin.settings.dateFormat);
        text.onChange(async (value) => {
          await this.plugin.saveSettings({ dateFormat: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.dateField'))
      .setDesc(t('settings.dateFieldDesc'))
      .addText((text) => {
        text.setPlaceholder('date').setValue(this.plugin.settings.dateField);
        text.onChange(async (value) => {
          await this.plugin.saveSettings({ dateField: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.templatePath'))
      .setDesc(t('settings.templatePathDesc'))
      .addText((text) => {
        text.setPlaceholder('Templates/Daily.md').setValue(this.plugin.settings.templatePath);
        text.onChange(async (value) => {
          await this.plugin.saveSettings({ templatePath: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.confirmCreate'))
      .setDesc(t('settings.confirmCreateDesc'))
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.confirmCreate).onChange(async (value) => {
          await this.plugin.saveSettings({ confirmCreate: value });
        });
      });

    containerEl.createEl('h3', { text: t('settings.calendar') });
    new Setting(containerEl)
      .setName(t('settings.showCalendarMood'))
      .setDesc(t('settings.showCalendarMoodDesc'))
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.showCalendarMood).onChange(async (value) => {
          await this.plugin.saveSettings({ showCalendarMood: value });
          this.display();
        });
      });
    new Setting(containerEl)
      .setName(t('settings.moodMarkerStyle'))
      .setDesc(t('settings.moodMarkerStyleDesc'))
      .addDropdown((dropdown) => {
        dropdown
          .addOption('dot', t('settings.moodMarkerDot'))
          .addOption('bar', t('settings.moodMarkerBar'))
          .setValue(this.plugin.settings.moodMarkerStyle)
          .onChange(async (value) => {
            await this.plugin.saveSettings({ moodMarkerStyle: value as MoodMarkerStyle });
          });
      });
    new Setting(containerEl)
      .setName(t('settings.showNoteCountBadge'))
      .setDesc(t('settings.showNoteCountBadgeDesc'))
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.showNoteCountBadge).onChange(async (value) => {
          await this.plugin.saveSettings({ showNoteCountBadge: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.showOnThisDay'))
      .setDesc(t('settings.showOnThisDayDesc'))
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.showOnThisDay).onChange(async (value) => {
          await this.plugin.saveSettings({ showOnThisDay: value });
        });
      });

    containerEl.createEl('h3', { text: t('settings.timeline') });
    new Setting(containerEl)
      .setName(t('settings.showExcerpt'))
      .setDesc(t('settings.showExcerptDesc'))
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.showExcerpt).onChange(async (value) => {
          await this.plugin.saveSettings({ showExcerpt: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.showCover'))
      .setDesc(t('settings.showCoverDesc'))
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.showCover).onChange(async (value) => {
          await this.plugin.saveSettings({ showCover: value });
        });
      });
    new Setting(containerEl)
      .setName(t('settings.pageSize'))
      .setDesc(t('settings.pageSizeDesc'))
      .addSlider((slider) => {
        slider
          .setLimits(10, 200, 10)
          .setValue(this.plugin.settings.timelinePageSize)
          .setDynamicTooltip()
          .onChange(async (value) => {
            await this.plugin.saveSettings({ timelinePageSize: value });
          });
      });

    containerEl.createEl('h3', { text: t('settings.data') });
    new Setting(containerEl)
      .setName(t('settings.metadataPath'))
      .setDesc(t('settings.metadataPathDesc'))
      .addText((text) => {
        text.setPlaceholder('Timeline/timeline-metadata.json').setValue(this.plugin.settings.metadataPath);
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
    new Setting(containerEl).setName(t('settings.import')).setDesc(t('settings.importDesc'));
    const fileInput = containerEl.createEl('input', {
      cls: 'a-tl-import-input',
      attr: { type: 'file', accept: '.json,application/json' },
    });
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      void file.text().then(async (text) => {
        await this.plugin.importMoodBackup(text);
        fileInput.value = '';
        this.display();
      });
    });

    const records = this.plugin.moods.exportRecords();
    const count = Object.keys(records).length;
    const streak = computeStreak(records, todayIso());
    new Setting(containerEl)
      .setName(t('settings.stats'))
      .setDesc(count > 0 ? t('settings.statsValue', { count, streak }) : t('settings.statsEmpty'));
  }
}
