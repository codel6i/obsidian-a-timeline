import { App, Modal, Notice } from 'obsidian';
import type ATimelinePlugin from '../plugin';
import { formatIsoForDisplay } from '../date-utils';
import { MOOD_OPTIONS, isMoodScore } from '../mood';
import type { MoodScore } from '../types';

export class MoodModal extends Modal {
  private selected: MoodScore | null;
  private readonly optionButtons: HTMLButtonElement[] = [];

  constructor(app: App, private readonly plugin: ATimelinePlugin, private readonly date: string) {
    super(app);
    this.selected = plugin.moods.getScore(date) ?? null;
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.addClass('a-tl-modal');
    const formatted = formatIsoForDisplay(this.date, this.plugin.language);
    contentEl.createEl('h3', { text: this.plugin.t('mood.title', { date: formatted }) });

    const existing = this.plugin.moods.getRecord(this.date);
    const options = contentEl.createDiv({ cls: 'a-tl-mood-options' });
    for (const option of MOOD_OPTIONS) {
      const btn = options.createEl('button', { cls: 'a-tl-mood-option', attr: { type: 'button' } });
      btn.createSpan({ cls: 'a-tl-mood-option-emoji', text: option.emoji });
      btn.createSpan({ cls: 'a-tl-mood-option-label', text: this.plugin.t(option.labelKey) });
      btn.style.setProperty('--a-tl-mood-color', option.color);
      if (this.selected === option.score) btn.addClass('is-selected');
      btn.addEventListener('click', () => {
        this.selected = option.score;
        for (const el of this.optionButtons) el.removeClass('is-selected');
        btn.addClass('is-selected');
      });
      this.optionButtons.push(btn);
    }

    const labelsInput = contentEl.createEl('input', {
      cls: 'a-tl-modal-input',
      attr: { type: 'text', placeholder: this.plugin.t('mood.labelsPlaceholder') },
    });
    labelsInput.value = existing ? existing.labels.join(', ') : '';

    const noteInput = contentEl.createEl('textarea', {
      cls: 'a-tl-modal-textarea',
      attr: { placeholder: this.plugin.t('mood.notePlaceholder'), rows: '3' },
    });
    noteInput.value = existing?.note ?? '';

    const footer = contentEl.createDiv({ cls: 'a-tl-modal-footer' });
    const save = footer.createEl('button', {
      cls: 'mod-cta',
      text: this.plugin.t('mood.save'),
      attr: { type: 'button' },
    });
    save.addEventListener('click', () => {
      void this.save(labelsInput.value, noteInput.value, formatted);
    });
    if (existing) {
      const remove = footer.createEl('button', {
        cls: 'mod-warning',
        text: this.plugin.t('mood.remove'),
        attr: { type: 'button' },
      });
      remove.addEventListener('click', () => void this.remove(formatted));
    }
    const cancel = footer.createEl('button', {
      text: this.plugin.t('mood.cancel'),
      attr: { type: 'button' },
    });
    cancel.addEventListener('click', () => this.close());
  }

  private async save(labelsRaw: string, note: string, formatted: string): Promise<void> {
    if (this.selected === null || !isMoodScore(this.selected)) {
      new Notice(this.plugin.t('mood.pickFirst'));
      return;
    }
    const labels = labelsRaw
      .split(/[,，]/)
      .map((label) => label.trim())
      .filter(Boolean);
    try {
      await this.plugin.moods.setRecord(this.date, { score: this.selected, labels, note });
      new Notice(this.plugin.t('mood.saved', { date: formatted }));
      this.close();
    } catch (error) {
      new Notice(String(error));
    }
  }

  private async remove(formatted: string): Promise<void> {
    try {
      await this.plugin.moods.removeRecord(this.date);
      new Notice(this.plugin.t('mood.removed', { date: formatted }));
      this.close();
    } catch (error) {
      new Notice(String(error));
    }
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
