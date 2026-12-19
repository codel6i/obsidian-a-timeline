import { App, Modal } from 'obsidian';
import type ATimelinePlugin from '../plugin';
import { formatIsoForDisplay } from '../date-utils';

export class CreateNoteModal extends Modal {
  constructor(app: App, private readonly plugin: ATimelinePlugin, private readonly date: string) {
    super(app);
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.addClass('a-tl-modal');
    contentEl.createEl('h3', { text: this.plugin.t('cal.createTitle') });
    contentEl.createEl('p', {
      text: this.plugin.t('cal.createDesc', {
        date: formatIsoForDisplay(this.date, this.plugin.language),
      }),
    });
    const footer = contentEl.createDiv({ cls: 'a-tl-modal-footer' });
    const confirm = footer.createEl('button', {
      cls: 'mod-cta',
      text: this.plugin.t('cal.createConfirm'),
      attr: { type: 'button' },
    });
    confirm.addEventListener('click', () => {
      this.close();
      void this.plugin.createDailyNote(this.date);
    });
    const cancel = footer.createEl('button', {
      text: this.plugin.t('cal.cancel'),
      attr: { type: 'button' },
    });
    cancel.addEventListener('click', () => this.close());
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
