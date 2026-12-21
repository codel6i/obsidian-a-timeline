import { describe, expect, it, vi } from 'vitest';
import ATimelinePlugin from '../src/plugin';

function makePlugin(leaves: Array<{ view?: unknown }>) {
  const revealLeaf = vi.fn(async () => {});
  const openFile = vi.fn(async () => {});
  const getLeaf = vi.fn(() => ({ openFile }));
  const plugin = Object.create(ATimelinePlugin.prototype) as ATimelinePlugin;
  (plugin as unknown as { app: unknown }).app = {
    workspace: { getLeavesOfType: () => leaves, revealLeaf, getLeaf },
  };
  return { plugin, revealLeaf, getLeaf, openFile };
}

describe('ATimelinePlugin.openFile', () => {
  it('reveals the existing leaf instead of opening a duplicate tab', async () => {
    const leaf = { view: { file: { path: 'Calendar/Daily/2026/12/2026-12-21.md' } } };
    const { plugin, revealLeaf, getLeaf } = makePlugin([leaf]);
    await plugin.openFile({ path: 'Calendar/Daily/2026/12/2026-12-21.md' } as never);
    expect(revealLeaf).toHaveBeenCalledWith(leaf);
    expect(getLeaf).not.toHaveBeenCalled();
  });

  it('opens a new tab when the note is not open yet', async () => {
    const { plugin, revealLeaf, getLeaf, openFile } = makePlugin([]);
    const file = { path: 'Calendar/Daily/2026/12/2026-12-22.md' };
    await plugin.openFile(file as never);
    expect(revealLeaf).not.toHaveBeenCalled();
    expect(getLeaf).toHaveBeenCalledWith('tab');
    expect(openFile).toHaveBeenCalledWith(file);
  });
});
