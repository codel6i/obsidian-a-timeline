import { describe, expect, it } from 'vitest';
import {
  basenameOf,
  isPathInFolder,
  normalizeFolder,
  normalizeVaultPath,
  parentFolder,
  relativeToFolder,
  stripExtension,
} from '../src/paths';

describe('paths', () => {
  it('normalizes folders', () => {
    expect(normalizeFolder(' /Daily//Notes/ ')).toBe('Daily/Notes');
    expect(normalizeFolder('Daily\\Notes')).toBe('Daily/Notes');
    expect(normalizeFolder('')).toBe('');
  });

  it('normalizes vault paths without stripping a trailing slash', () => {
    expect(normalizeVaultPath('/a//b/c.md')).toBe('a/b/c.md');
    expect(normalizeVaultPath('a\\b.md')).toBe('a/b.md');
  });

  it('checks folder membership at path boundaries', () => {
    expect(isPathInFolder('Daily/2026-01-01.md', 'Daily')).toBe(true);
    expect(isPathInFolder('Daily/Sub/2026-01-01.md', 'Daily')).toBe(true);
    expect(isPathInFolder('Daily2/2026-01-01.md', 'Daily')).toBe(false);
    expect(isPathInFolder('Daily/2026-01-01.md', 'Daily/')).toBe(true);
  });

  it('treats an empty folder as the whole vault', () => {
    expect(isPathInFolder('anything/x.md', '')).toBe(true);
  });

  it('splits basename, extension and parent folder', () => {
    expect(basenameOf('Daily/2026-01-01.md')).toBe('2026-01-01.md');
    expect(basenameOf('root.md')).toBe('root.md');
    expect(stripExtension('2026-01-01.md')).toBe('2026-01-01');
    expect(stripExtension('noext')).toBe('noext');
    expect(parentFolder('Daily/Sub/x.md')).toBe('Daily/Sub');
    expect(parentFolder('x.md')).toBe('');
  });

  it('computes paths relative to the daily folder', () => {
    expect(relativeToFolder('Daily/2026/12/2026-12-19.md', 'Daily')).toBe('2026/12/2026-12-19.md');
    expect(relativeToFolder('Daily/2026-12-19.md', 'Daily/')).toBe('2026-12-19.md');
    expect(relativeToFolder('Other/x.md', 'Daily')).toBe('Other/x.md');
    expect(relativeToFolder('Daily/x.md', '')).toBe('Daily/x.md');
  });
});
