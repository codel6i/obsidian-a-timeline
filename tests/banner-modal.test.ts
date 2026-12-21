// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { BannerModal } from '../src/modals/banner-modal';
import { BUILTIN_BANNERS } from '../src/builtin-banners';
import { normalizeSettings } from '../src/settings';
import { translate } from '../src/i18n';

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

function makePlugin(cover: string | null) {
  const plugin: any = {
    settings: normalizeSettings({}),
    language: 'zh',
    t: (key: string, vars?: Record<string, string | number>) => translate('zh', key, vars),
    index: { getByPath: () => ({ cover }) },
    setEntryBanner: vi.fn(async () => true),
  };
  return plugin;
}

describe('BannerModal', () => {
  it('renders one option per built-in banner with an inline SVG thumbnail', () => {
    const modal = new BannerModal({} as never, makePlugin(null), 'Timeline/Daily/2026-12-16.md');
    modal.open();
    const options = modal.contentEl.querySelectorAll('.a-tl-banner-option');
    expect(options).toHaveLength(BUILTIN_BANNERS.length);
    for (const option of options) {
      const img = option.querySelector('img') as HTMLImageElement;
      expect(img.getAttribute('src')?.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    }
    expect(modal.contentEl.querySelector('.a-tl-modal-subtitle')?.textContent).toBe(
      'Timeline/Daily/2026-12-16.md',
    );
  });

  it('writes the chosen built-in banner as an a-timeline: ref', async () => {
    const plugin = makePlugin(null);
    const modal = new BannerModal({} as never, plugin, 'Timeline/Daily/2026-12-16.md');
    modal.open();
    const sea = [...modal.contentEl.querySelectorAll('.a-tl-banner-option')].find((option) =>
      option.textContent?.includes('海边'),
    ) as HTMLButtonElement;
    sea.click();
    await flush();
    expect(plugin.setEntryBanner).toHaveBeenCalledWith('Timeline/Daily/2026-12-16.md', 'a-timeline:sea');
  });

  it('marks the current banner and offers removal only then', async () => {
    const plugin = makePlugin('a-timeline:sakura');
    const modal = new BannerModal({} as never, plugin, 'Timeline/Daily/2026-12-16.md');
    modal.open();
    const selected = modal.contentEl.querySelectorAll('.a-tl-banner-option.is-selected');
    expect(selected).toHaveLength(1);
    expect(selected[0].textContent).toContain('樱花');
    const remove = modal.contentEl.querySelector('.a-tl-banner-remove') as HTMLButtonElement;
    expect(remove).not.toBeNull();
    remove.click();
    await flush();
    expect(plugin.setEntryBanner).toHaveBeenCalledWith('Timeline/Daily/2026-12-16.md', null);

    const plain = new BannerModal({} as never, makePlugin(null), 'x.md');
    plain.open();
    expect(plain.contentEl.querySelector('.a-tl-banner-remove')).toBeNull();
  });
});
