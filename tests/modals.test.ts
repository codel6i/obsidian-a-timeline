// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { MoodModal } from '../src/modals/mood-modal';
import { CreateNoteModal } from '../src/modals/create-note-modal';
import { normalizeSettings } from '../src/settings';
import { translate } from '../src/i18n';
import type { MoodRecord, MoodScore } from '../src/types';

function mood(score: MoodScore): MoodRecord {
  return { score, labels: [], note: '', recordedAt: 'r', updatedAt: 'u' };
}

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

function makePlugin(records: Record<string, MoodRecord>) {
  const createDailyNote = vi.fn(async () => null);
  const plugin: any = {
    settings: normalizeSettings({}),
    language: 'zh',
    t: (key: string, vars?: Record<string, string | number>) => translate('zh', key, vars),
    moods: {
      getScore: vi.fn((date: string) => records[date]?.score),
      getRecord: vi.fn((date: string) => records[date]),
      setRecord: vi.fn(async (date: string, input: { score: MoodScore; labels?: string[]; note?: string }) => {
        records[date] = { score: input.score, labels: input.labels ?? [], note: input.note ?? '', recordedAt: 'r', updatedAt: 'u' };
        return records[date];
      }),
      removeRecord: vi.fn(async (date: string) => {
        const had = Boolean(records[date]);
        delete records[date];
        return had;
      }),
    },
    createDailyNote,
    syncMoodLabelsToNote: vi.fn(async () => true),
  };
  return { plugin, createDailyNote };
}

describe('MoodModal', () => {
  it('renders five mood options, the date and the existing selection', () => {
    const { plugin } = makePlugin({ '2026-12-19': mood(1) });
    const modal = new MoodModal({} as never, plugin, '2026-12-19');
    modal.open();
    const options = modal.contentEl.querySelectorAll('.a-tl-mood-option');
    expect(options).toHaveLength(5);
    expect(modal.contentEl.querySelector('.a-tl-modal-subtitle')?.textContent).toBe('2026-12-19');
    expect(modal.contentEl.querySelector('h3')?.textContent).toContain('2026年12月19日');
    const selected = modal.contentEl.querySelectorAll('.a-tl-mood-option.is-selected');
    expect(selected).toHaveLength(1);
    expect(selected[0].textContent).toContain('不错');
    expect(selected[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('updates the selection and aria-pressed when an option is clicked', () => {
    const { plugin } = makePlugin({});
    const modal = new MoodModal({} as never, plugin, '2026-12-19');
    modal.open();
    const options = modal.contentEl.querySelectorAll('.a-tl-mood-option');
    (options[4] as HTMLElement).click();
    expect(options[4].classList.contains('is-selected')).toBe(true);
    expect(options[4].getAttribute('aria-pressed')).toBe('true');
    expect(options[0].classList.contains('is-selected')).toBe(false);
    expect(options[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('toggles preset label chips into the labels input', () => {
    const { plugin } = makePlugin({});
    const modal = new MoodModal({} as never, plugin, '2026-12-19');
    modal.open();
    const chips = modal.contentEl.querySelectorAll('.a-tl-label-chip');
    expect(chips).toHaveLength(8);
    const chipsInput = modal.contentEl.querySelector('.a-tl-modal-input') as HTMLInputElement;
    expect(chipsInput.value).toBe('');
    (chips[0] as HTMLElement).click();
    expect(chipsInput.value).toBe('工作');
    expect(chips[0].classList.contains('is-selected')).toBe(true);
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
    (chips[0] as HTMLElement).click();
    expect(chipsInput.value).toBe('');
    expect(chips[0].classList.contains('is-selected')).toBe(false);
  });

  it('syncs chips when custom labels are typed', () => {
    const { plugin } = makePlugin({});
    const modal = new MoodModal({} as never, plugin, '2026-12-19');
    modal.open();
    const input = modal.contentEl.querySelector('.a-tl-modal-input') as HTMLInputElement;
    input.value = '学习, 自定义';
    input.dispatchEvent(new Event('input'));
    const chips = modal.contentEl.querySelectorAll('.a-tl-label-chip');
    expect(chips[1].classList.contains('is-selected')).toBe(true);
    expect(chips[0].classList.contains('is-selected')).toBe(false);
  });

  it('saves the selected score, labels and note and closes', async () => {
    const { plugin } = makePlugin({});
    const modal = new MoodModal({} as never, plugin, '2026-12-19');
    modal.open();
    (modal.contentEl.querySelectorAll('.a-tl-mood-option')[3] as HTMLElement).click();
    const labelsInput = modal.contentEl.querySelector('.a-tl-modal-input') as HTMLInputElement;
    labelsInput.value = '工作, 朋友';
    const noteInput = modal.contentEl.querySelector('.a-tl-modal-textarea') as HTMLTextAreaElement;
    noteInput.value = ' 今天不错 ';
    (modal.contentEl.querySelector('.mod-cta') as HTMLElement).click();
    await flush();
    expect(plugin.moods.setRecord).toHaveBeenCalledWith('2026-12-19', {
      score: 1,
      labels: ['工作', '朋友'],
      note: ' 今天不错 ',
    });
    expect(plugin.syncMoodLabelsToNote).toHaveBeenCalledWith('2026-12-19', [], ['工作', '朋友']);
    expect(modal.contentEl.children.length).toBe(0);
  });

  it('does not save without a selected mood', async () => {
    const { plugin } = makePlugin({});
    const modal = new MoodModal({} as never, plugin, '2026-12-19');
    modal.open();
    (modal.contentEl.querySelector('.mod-cta') as HTMLElement).click();
    await flush();
    expect(plugin.moods.setRecord).not.toHaveBeenCalled();
    expect(modal.contentEl.children.length).toBeGreaterThan(0);
  });

  it('shows remove only for existing records and deletes through the store', async () => {
    const { plugin: emptyPlugin } = makePlugin({});
    const emptyModal = new MoodModal({} as never, emptyPlugin, '2026-12-19');
    emptyModal.open();
    expect(emptyModal.contentEl.querySelector('.a-tl-btn-ghost-danger')).toBeNull();

    const records: Record<string, MoodRecord> = { '2026-12-19': mood(2) };
    const { plugin } = makePlugin(records);
    const modal = new MoodModal({} as never, plugin, '2026-12-19');
    modal.open();
    const remove = modal.contentEl.querySelector('.a-tl-btn-ghost-danger') as HTMLElement;
    expect(remove).not.toBeNull();
    remove.click();
    await flush();
    expect(plugin.moods.removeRecord).toHaveBeenCalledWith('2026-12-19');
    expect(plugin.syncMoodLabelsToNote).toHaveBeenCalledWith('2026-12-19', [], []);
    expect(records['2026-12-19']).toBeUndefined();
    expect(modal.contentEl.children.length).toBe(0);
  });
});

describe('CreateNoteModal', () => {
  it('shows the target path and creates the daily note on confirm', async () => {
    const { plugin, createDailyNote } = makePlugin({});
    const modal = new CreateNoteModal({} as never, plugin, '2026-12-19');
    modal.open();
    expect(modal.contentEl.querySelector('.a-tl-modal-path code')?.textContent).toBe(
      'Timeline/Daily/2026-12-19.md',
    );
    expect(modal.contentEl.querySelector('.a-tl-modal-desc')?.textContent).toContain('没有日记');
    (modal.contentEl.querySelector('.mod-cta') as HTMLElement).click();
    await flush();
    expect(createDailyNote).toHaveBeenCalledWith('2026-12-19');
    expect(modal.contentEl.children.length).toBe(0);
  });

  it('closes without creating on cancel', async () => {
    const { plugin, createDailyNote } = makePlugin({});
    const modal = new CreateNoteModal({} as never, plugin, '2026-12-19');
    modal.open();
    const cancel = [...modal.contentEl.querySelectorAll('.a-tl-modal-footer button')].find(
      (el) => el.textContent === '取消',
    ) as HTMLElement;
    cancel.click();
    await flush();
    expect(createDailyNote).not.toHaveBeenCalled();
    expect(modal.contentEl.children.length).toBe(0);
  });
});
