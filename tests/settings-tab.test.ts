// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { ATimelineSettingTab } from '../src/settings-tab';
import { DEFAULT_SETTINGS, normalizeSettings } from '../src/settings';
import { translate } from '../src/i18n';

function makePlugin(overrides: Partial<typeof DEFAULT_SETTINGS> = {}) {
  const plugin: any = {
    settings: normalizeSettings(overrides),
    t: (key: string, vars?: Record<string, string | number>) => translate('zh', key, vars),
    saveSettings: vi.fn(async (patch: Record<string, unknown>) => Object.assign(plugin.settings, patch)),
    exportMoods: vi.fn(),
    importMoodBackup: vi.fn(async () => {}),
    moods: { exportRecords: () => ({}) },
  };
  return plugin;
}

describe('ATimelineSettingTab', () => {
  it('renders every choice control as the shared dropdown and saves the picked value', () => {
    const plugin = makePlugin();
    const tab = new ATimelineSettingTab({} as never, plugin as never);
    tab.display();
    // language, week start, default banner, mood marker style
    const dropdowns = [...tab.containerEl.querySelectorAll('.a-tl-dropdown')] as HTMLElement[];
    expect(dropdowns).toHaveLength(4);
    expect(tab.containerEl.querySelector('select')).toBeNull();

    const pick = (dropdown: HTMLElement, label: string): void => {
      (dropdown.querySelector('.a-tl-dropdown-trigger') as HTMLElement).click();
      const menus = [...document.body.querySelectorAll('.a-tl-dropdown-menu')];
      const menu = menus[menus.length - 1];
      const row = [...menu.querySelectorAll('.a-tl-dropdown-option')].find((el) =>
        el.textContent?.includes(label),
      ) as HTMLElement;
      row.click();
    };

    pick(dropdowns[1], '周日');
    expect(plugin.saveSettings).toHaveBeenCalledWith({ weekStart: 'sunday' });
    pick(dropdowns[3], '色条');
    expect(plugin.saveSettings).toHaveBeenCalledWith({ moodMarkerStyle: 'bar' });
  });
  it('renders the five-level legend as coloured chips driven by a CSS variable', () => {
    const plugin = makePlugin();
    const tab = new ATimelineSettingTab({} as never, plugin as never);
    tab.display();
    const chips = [...tab.containerEl.querySelectorAll('.a-tl-legend-chip')] as HTMLElement[];
    expect(chips).toHaveLength(5);
    for (const chip of chips) {
      expect(chip.style.getPropertyValue('--a-tl-mood-color')).toMatch(/^#/);
      expect(chip.querySelector('.a-tl-legend-dot')).not.toBeNull();
    }
  });

  it('saves the mood board toggle', () => {
    const plugin = makePlugin();
    const tab = new ATimelineSettingTab({} as never, plugin as never);
    tab.display();
    const toggles = [...tab.containerEl.querySelectorAll('input[type="checkbox"]')] as HTMLInputElement[];
    const board = toggles.find((input) =>
      input.closest('.setting-item')?.textContent?.includes('显示心情看板'),
    ) as HTMLInputElement;
    expect(board).toBeTruthy();
    expect(board.checked).toBe(true);
    board.checked = false;
    board.dispatchEvent(new Event('change'));
    expect(plugin.saveSettings).toHaveBeenCalledWith({ showMoodBoard: false });
  });

  it('hides the raw file input behind an import button and shows the chosen file state', () => {
    const plugin = makePlugin();
    const tab = new ATimelineSettingTab({} as never, plugin as never);
    tab.display();
    const input = tab.containerEl.querySelector('.a-tl-import-input') as HTMLInputElement;
    expect(input.type).toBe('file');
    const button = [...tab.containerEl.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('选择备份文件'),
    ) as HTMLButtonElement;
    expect(button).toBeTruthy();
    expect(tab.containerEl.querySelector('.a-tl-import-file')?.textContent).toBe('未选择文件');
  });
  it('offers Random in the default-banner dropdown and saves it', () => {
    const plugin = makePlugin();
    const tab = new ATimelineSettingTab({} as never, plugin as never);
    tab.display();
    const dropdowns = [...tab.containerEl.querySelectorAll('.a-tl-dropdown')] as HTMLElement[];
    // language, week start, default banner, mood marker style
    expect(dropdowns).toHaveLength(4);
    const banner = dropdowns[2];
    (banner.querySelector('.a-tl-dropdown-trigger') as HTMLElement).click();
    const rows = [...document.body.querySelectorAll('.a-tl-dropdown-menu .a-tl-dropdown-option')] as HTMLElement[];
    expect(rows).toHaveLength(30);
    expect(rows[0].getAttribute('data-value')).toBe('');
    expect(rows[1].getAttribute('data-value')).toBe('random');
    expect(rows[1].textContent).toContain('随机');
    rows[1].click();
    expect(plugin.saveSettings).toHaveBeenCalledWith({ defaultBanner: 'random' });
  });

  it('collapses the banner gallery by default and remembers the open state', () => {
    const plugin = makePlugin();
    const tab = new ATimelineSettingTab({} as never, plugin as never);
    tab.display();
    const gallery = tab.containerEl.querySelector('.a-tl-banner-details') as HTMLDetailsElement;
    expect(gallery).not.toBeNull();
    expect(gallery.open).toBe(false);
    expect(gallery.querySelectorAll('.a-tl-banner-gallery-item')).toHaveLength(28);
    gallery.open = true;
    gallery.dispatchEvent(new Event('toggle'));
    expect(window.localStorage.getItem('a-timeline:settings-banner-gallery-open')).toBe('1');
    tab.display();
    expect((tab.containerEl.querySelector('.a-tl-banner-details') as HTMLDetailsElement).open).toBe(true);
  });
  it('renders five mood colour pickers and saves a chosen colour', () => {
    const plugin = makePlugin();
    const tab = new ATimelineSettingTab({} as never, plugin as never);
    tab.display();
    const inputs = [...tab.containerEl.querySelectorAll('input[type="color"]')] as HTMLInputElement[];
    expect(inputs).toHaveLength(5);
    expect(inputs[0].value).toBe('#2e9d5b');
    expect(inputs[4].value).toBe('#d9534f');
    inputs[4].value = '#123456';
    inputs[4].dispatchEvent(new Event('change'));
    expect(plugin.saveSettings).toHaveBeenCalledWith({
      moodColors: { '-2': '#2e9d5b', '-1': '#7cb342', '0': '#9aa0a6', '1': '#e8913a', '2': '#123456' },
    });
    const reset = [...tab.containerEl.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('恢复默认颜色'),
    ) as HTMLButtonElement;
    expect(reset).toBeTruthy();
    reset.click();
    expect(plugin.saveSettings).toHaveBeenCalledWith({
      moodColors: { '-2': '#2e9d5b', '-1': '#7cb342', '0': '#9aa0a6', '1': '#e8913a', '2': '#d9534f' },
    });
  });

  it('updates the swatches and legend in place after a colour change, without rebuilding the tab', async () => {
    const plugin = makePlugin();
    const tab = new ATimelineSettingTab({} as never, plugin as never);
    tab.display();
    const inputs = [...tab.containerEl.querySelectorAll('input[type="color"]')] as HTMLInputElement[];
    const hexes = [...tab.containerEl.querySelectorAll('.a-tl-mood-color-hex')] as HTMLElement[];
    const chips = [...tab.containerEl.querySelectorAll('.a-tl-legend-chip')] as HTMLElement[];
    inputs[4].value = '#123456';
    inputs[4].dispatchEvent(new Event('change'));
    await Promise.resolve();
    await Promise.resolve();
    // the very same nodes are reused, so the settings pane keeps its scroll position
    expect([...tab.containerEl.querySelectorAll('input[type="color"]')][4]).toBe(inputs[4]);
    expect(hexes[4].textContent).toBe('#123456');
    expect(chips[4].style.getPropertyValue('--a-tl-mood-color')).toBe('#123456');

    const reset = [...tab.containerEl.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('恢复默认颜色'),
    ) as HTMLButtonElement;
    reset.click();
    await Promise.resolve();
    await Promise.resolve();
    expect(hexes[4].textContent).toBe('#d9534f');
    expect(chips[4].style.getPropertyValue('--a-tl-mood-color')).toBe('#d9534f');
  });
});
