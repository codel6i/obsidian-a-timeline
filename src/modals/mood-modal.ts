import { App, Modal, Notice, setIcon } from 'obsidian';
import type ATimelinePlugin from '../plugin';
import { formatIsoForDisplay } from '../date-utils';
import { MOOD_OPTIONS, isMoodScore, moodColor } from '../mood';
import type { MoodScore } from '../types';

export class MoodModal extends Modal {
  private selected: MoodScore | null;
  private readonly optionButtons: HTMLButtonElement[] = [];
  private readonly chipButtons = new Map<string, HTMLButtonElement>();
  private labelsInput: HTMLInputElement | null = null;
  private noteInput: HTMLTextAreaElement | null = null;

  constructor(app: App, private readonly plugin: ATimelinePlugin, private readonly date: string) {
    super(app);
    this.selected = plugin.moods.getScore(date) ?? null;
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.addClass('a-tl-modal');
    contentEl.addClass('a-tl-mood-modal');
    const lang = this.plugin.language;
    const formatted = formatIsoForDisplay(this.date, lang);
    const existing = this.plugin.moods.getRecord(this.date);

    const header = contentEl.createDiv({ cls: 'a-tl-modal-header' });
    header.createEl('h3', { text: this.plugin.t('mood.title', { date: formatted }) });
    header.createDiv({ cls: 'a-tl-modal-subtitle', text: this.date });

    const options = contentEl.createDiv({ cls: 'a-tl-mood-options' });
    for (const option of MOOD_OPTIONS) {
      const selected = this.selected === option.score;
      const btn = options.createEl('button', {
        cls: 'a-tl-mood-option',
        attr: { type: 'button', 'aria-pressed': selected ? 'true' : 'false', title: this.plugin.t(option.labelKey) },
      });
      btn.setCssProps({ '--a-tl-mood-color': moodColor(option.score, this.plugin.settings.moodColors) });
      btn.createSpan({ cls: 'a-tl-mood-option-emoji', text: option.emoji });
      btn.createSpan({ cls: 'a-tl-mood-option-label', text: this.plugin.t(option.labelKey) });
      if (selected) btn.addClass('is-selected');
      btn.addEventListener('click', () => this.select(option.score));
      this.optionButtons.push(btn);
    }

    const presets = this.plugin
      .t('mood.presetLabels')
      .split(',')
      .map((label) => label.trim())
      .filter(Boolean);
    const currentLabels = existing ? existing.labels.map((label) => label.toLowerCase()) : [];
    const presetWrap = contentEl.createDiv({ cls: 'a-tl-label-chips' });
    for (const preset of presets) {
      const active = currentLabels.includes(preset.toLowerCase());
      const chip = presetWrap.createEl('button', {
        cls: 'a-tl-label-chip',
        text: preset,
        attr: { type: 'button', 'aria-pressed': active ? 'true' : 'false' },
      });
      if (active) chip.addClass('is-selected');
      chip.addEventListener('click', () => this.togglePresetLabel(preset));
      this.chipButtons.set(preset.toLowerCase(), chip);
    }

    this.labelsInput = contentEl.createEl('input', {
      cls: 'a-tl-modal-input',
      attr: { type: 'text', placeholder: this.plugin.t('mood.labelsPlaceholder') },
    });
    this.labelsInput.value = existing ? existing.labels.join(', ') : '';
    this.labelsInput.addEventListener('input', () => this.syncChipsFromInput());
    contentEl.createDiv({ cls: 'a-tl-mood-tags-hint', text: this.plugin.t('mood.tagsHint') });

    this.noteInput = contentEl.createEl('textarea', {
      cls: 'a-tl-modal-textarea',
      attr: { placeholder: this.plugin.t('mood.notePlaceholder'), rows: '3' },
    });
    this.noteInput.value = existing?.note ?? '';

    const footer = contentEl.createDiv({ cls: 'a-tl-modal-footer' });
    if (existing) {
      const remove = footer.createEl('button', {
        cls: 'a-tl-btn a-tl-btn-ghost-danger',
        attr: { type: 'button' },
      });
      const removeIcon = remove.createSpan({ cls: 'a-tl-btn-icon' });
      setIcon(removeIcon, 'trash-2');
      remove.createSpan({ text: this.plugin.t('mood.remove') });
      remove.addEventListener('click', () => void this.remove(formatted));
    }
    footer.createDiv({ cls: 'a-tl-modal-spacer' });
    const cancel = footer.createEl('button', {
      cls: 'a-tl-btn a-tl-btn-ghost',
      text: this.plugin.t('mood.cancel'),
      attr: { type: 'button' },
    });
    cancel.addEventListener('click', () => this.close());
    const save = footer.createEl('button', {
      cls: 'a-tl-btn a-tl-btn-primary mod-cta',
      attr: { type: 'button' },
    });
    const saveIcon = save.createSpan({ cls: 'a-tl-btn-icon' });
    setIcon(saveIcon, 'check');
    save.createSpan({ text: this.plugin.t('mood.save') });
    save.addEventListener('click', () => void this.save(formatted));
  }

  private select(score: MoodScore): void {
    this.selected = score;
    for (const btn of this.optionButtons) {
      btn.classList.remove('is-selected');
      btn.setAttribute('aria-pressed', 'false');
    }
    const index = MOOD_OPTIONS.findIndex((option) => option.score === score);
    const button = this.optionButtons[index];
    if (button) {
      button.addClass('is-selected');
      button.setAttribute('aria-pressed', 'true');
    }
  }

  private parseLabels(): string[] {
    return (this.labelsInput?.value ?? '')
      .split(/[,，]/)
      .map((label) => label.trim())
      .filter(Boolean);
  }

  private togglePresetLabel(preset: string): void {
    const labels = this.parseLabels();
    const key = preset.toLowerCase();
    const existingIndex = labels.findIndex((label) => label.toLowerCase() === key);
    if (existingIndex >= 0) labels.splice(existingIndex, 1);
    else labels.push(preset);
    if (this.labelsInput) this.labelsInput.value = labels.join(', ');
    this.syncChipsFromInput();
  }

  private syncChipsFromInput(): void {
    const keys = this.parseLabels().map((label) => label.toLowerCase());
    for (const [key, chip] of this.chipButtons) {
      const active = keys.includes(key);
      chip.classList.toggle('is-selected', active);
      chip.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  private async save(formatted: string): Promise<void> {
    if (this.selected === null || !isMoodScore(this.selected)) {
      new Notice(this.plugin.t('mood.pickFirst'));
      return;
    }
    try {
      const labels = this.parseLabels();
      const previous = this.plugin.moods.getRecord(this.date);
      await this.plugin.moods.setRecord(this.date, {
        score: this.selected,
        labels,
        note: this.noteInput?.value ?? '',
      });
      await this.plugin.syncMoodLabelsToNote(this.date, previous?.labels ?? [], labels);
      new Notice(this.plugin.t('mood.saved', { date: formatted }));
      this.close();
    } catch (error) {
      new Notice(String(error));
    }
  }

  private async remove(formatted: string): Promise<void> {
    try {
      const previous = this.plugin.moods.getRecord(this.date);
      await this.plugin.moods.removeRecord(this.date);
      await this.plugin.syncMoodLabelsToNote(this.date, previous?.labels ?? [], []);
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
