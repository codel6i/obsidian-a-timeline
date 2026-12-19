import { App, Modal, setIcon } from 'obsidian';
import type ATimelinePlugin from '../plugin';
import { formatIsoForDisplay } from '../date-utils';
import { buildDailyNotePath } from '../create-note';

export class CreateNoteModal extends Modal {
  constructor(app: App, private readonly plugin: ATimelinePlugin, private readonly date: string) {
    super(app);
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.addClass('a-tl-modal');
    contentEl.addClass('a-tl-create-modal');

    const header = contentEl.createDiv({ cls: 'a-tl-modal-header' });
    header.createEl('h3', { text: this.plugin.t('cal.createTitle') });
    header.createDiv({ cls: 'a-tl-modal-subtitle', text: this.date });

    contentEl.createDiv({
      cls: 'a-tl-modal-date',
      text: formatIsoForDisplay(this.date, this.plugin.language),
    });
    contentEl.createEl('p', { cls: 'a-tl-modal-desc', text: this.plugin.t('cal.createHint') });

    const path = buildDailyNotePath(
      this.plugin.settings.dailyFolder,
      this.plugin.settings.dateFormat,
      this.date,
    );
    const preview = contentEl.createDiv({ cls: 'a-tl-modal-path' });
    const previewIcon = preview.createSpan({ cls: 'a-tl-btn-icon' });
    setIcon(previewIcon, 'file-text');
    preview.createSpan({ cls: 'a-tl-modal-path-label', text: this.plugin.t('cal.createPath') });
    preview.createEl('code', { text: path });

    const footer = contentEl.createDiv({ cls: 'a-tl-modal-footer' });
    footer.createDiv({ cls: 'a-tl-modal-spacer' });
    const cancel = footer.createEl('button', {
      cls: 'a-tl-btn a-tl-btn-ghost',
      text: this.plugin.t('cal.cancel'),
      attr: { type: 'button' },
    });
    cancel.addEventListener('click', () => this.close());
    const confirm = footer.createEl('button', {
      cls: 'a-tl-btn a-tl-btn-primary mod-cta',
      attr: { type: 'button' },
    });
    const confirmIcon = confirm.createSpan({ cls: 'a-tl-btn-icon' });
    setIcon(confirmIcon, 'calendar-plus');
    confirm.createSpan({ text: this.plugin.t('cal.createConfirm') });
    confirm.addEventListener('click', () => {
      this.close();
      void this.plugin.createDailyNote(this.date);
    });
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
