import { describe, expect, it } from 'vitest';
import { parseFrontmatter, setFrontmatterField } from '../src/frontmatter';

describe('setFrontmatterField', () => {
  it('adds a field to existing frontmatter', () => {
    const out = setFrontmatterField('---\ndate: 2026-12-16\n---\n\n# Hi\n', 'banner', 'a-timeline:sea');
    expect(out).toBe('---\ndate: 2026-12-16\nbanner: "a-timeline:sea"\n---\n\n# Hi\n');
    expect(parseFrontmatter(out).banner).toBe('a-timeline:sea');
  });

  it('replaces an existing field instead of duplicating it', () => {
    const out = setFrontmatterField('---\nbanner: "a-timeline:sea"\n---\nbody\n', 'banner', 'a-timeline:night');
    expect(out).toBe('---\nbanner: "a-timeline:night"\n---\nbody\n');
  });

  it('creates frontmatter when the note has none', () => {
    expect(setFrontmatterField('# Hi\n', 'banner', 'a-timeline:sea')).toBe(
      '---\nbanner: "a-timeline:sea"\n---\n# Hi\n',
    );
  });

  it('removes the field and keeps the remaining frontmatter', () => {
    const out = setFrontmatterField('---\ndate: 2026-12-16\nbanner: "a-timeline:sea"\n---\nbody\n', 'banner', null);
    expect(out).toBe('---\ndate: 2026-12-16\n---\nbody\n');
  });

  it('drops the whole block when the last field is removed', () => {
    expect(setFrontmatterField('---\nbanner: "a-timeline:sea"\n---\nbody\n', 'banner', null)).toBe('body\n');
  });

  it('is a no-op for removal when there is no frontmatter', () => {
    expect(setFrontmatterField('body\n', 'banner', null)).toBe('body\n');
  });
});
