import { describe, expect, it } from 'vitest';
import { findLeafForFile } from '../src/workspace-utils';

describe('findLeafForFile', () => {
  it('returns the leaf already showing that file path', () => {
    const a = { view: { file: { path: 'Calendar/Daily/2026/12/2026-12-21.md' } } };
    const b = { view: { file: { path: 'Calendar/Daily/2026/12/2026-12-20.md' } } };
    expect(findLeafForFile([a, b], 'Calendar/Daily/2026/12/2026-12-21.md')).toBe(a);
  });

  it('returns null when the file is not open in any leaf', () => {
    const a = { view: { file: { path: 'other.md' } } };
    expect(findLeafForFile([a], 'Calendar/Daily/2026/12/2026-12-21.md')).toBeNull();
  });

  it('ignores leaves without a file-backed view', () => {
    const empty = { view: {} };
    const noView = {};
    expect(findLeafForFile([empty, noView], 'a.md')).toBeNull();
  });
});
