import { App, Modal, Notice } from 'obsidian';
import type ATimelinePlugin from '../plugin';
import { BUILTIN_BANNERS, BUILTIN_BANNER_PREFIX, builtinBannerId, builtinBannerUrl } from '../builtin-banners';

/** Pick one of the plugin's bundled SVG banners (or clear the banner). */
export class BannerModal extends Modal {
  private readonly path: string;
  private readonly currentId: string | null;

  constructor(app: App, private readonly plugin: ATimelinePlugin, path: string) {
    super(app);
    this.path = path;
    const entry = plugin.index.getByPath(path);
    this.currentId = builtinBannerId(entry?.cover ?? null);
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.addClass('a-tl-modal');
    contentEl.addClass('a-tl-banner-modal');

    const header = contentEl.createDiv({ cls: 'a-tl-modal-header' });
    header.createEl('h3', { text: this.plugin.t('banner.title') });
    header.createDiv({ cls: 'a-tl-modal-subtitle', text: this.path });
    contentEl.createEl('p', { cls: 'a-tl-banner-hint', text: this.plugin.t('banner.hint') });

    const grid = contentEl.createDiv({ cls: 'a-tl-banner-grid' });
    for (const banner of BUILTIN_BANNERS) {
      const name = this.plugin.t(banner.labelKey);
      const selected = banner.id === this.currentId;
      const button = grid.createEl('button', {
        cls: 'a-tl-banner-option' + (selected ? ' is-selected' : ''),
        attr: { type: 'button', 'aria-pressed': selected ? 'true' : 'false', title: name },
      });
      button.createEl('img', {
        cls: 'a-tl-banner-thumb',
        attr: { src: builtinBannerUrl(BUILTIN_BANNER_PREFIX + banner.id) ?? '', alt: '', loading: 'lazy' },
      });
      button.createSpan({ cls: 'a-tl-banner-name', text: name });
      button.addEventListener('click', () => void this.choose(banner.id));
    }

    const footer = contentEl.createDiv({ cls: 'a-tl-modal-footer' });
    if (this.currentId) {
      const remove = footer.createEl('button', {
        cls: 'a-tl-btn a-tl-btn-ghost-danger a-tl-banner-remove',
        text: this.plugin.t('banner.remove'),
        attr: { type: 'button' },
      });
      remove.addEventListener('click', () => void this.choose(null));
    }
    footer.createDiv({ cls: 'a-tl-modal-spacer' });
    const close = footer.createEl('button', {
      cls: 'a-tl-btn a-tl-btn-ghost',
      text: this.plugin.t('banner.close'),
      attr: { type: 'button' },
    });
    close.addEventListener('click', () => this.close());
  }

  private async choose(id: string | null): Promise<void> {
    const ok = await this.plugin.setEntryBanner(this.path, id ? BUILTIN_BANNER_PREFIX + id : null);
    if (!ok) {
      new Notice(this.plugin.t('banner.failed'));
    } else if (id) {
      new Notice(this.plugin.t('banner.applied', { name: this.plugin.t('banner.builtin.' + id) }));
    } else {
      new Notice(this.plugin.t('banner.removed'));
    }
    this.close();
  }
}
