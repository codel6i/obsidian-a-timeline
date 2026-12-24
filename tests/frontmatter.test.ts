import { describe, expect, it } from 'vitest';
import { parseFrontmatter, setFrontmatterField, setFrontmatterList } from '../src/frontmatter';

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

describe('setFrontmatterList', () => {
  it('writes an inline list as a block list', () => {
    const out = setFrontmatterList('---\ndate: 2026-12-24\ntags: [工作日, 努力]\n---\nbody\n', 'tags', ['工作日', '努力', 'up']);
    expect(out).toBe('---\ndate: 2026-12-24\ntags:\n  - 工作日\n  - 努力\n  - up\n---\nbody\n');
    expect(parseFrontmatter(out).tags).toEqual(['工作日', '努力', 'up']);
  });

  it('replaces an existing block list and keeps other frontmatter', () => {
    const out = setFrontmatterList('---\ntags:\n  - life\n  - reading\ndate: 2026-12-20\n---\nbody\n', 'tags', ['life', 'reading', '工作']);
    expect(out).toBe('---\ntags:\n  - life\n  - reading\n  - 工作\ndate: 2026-12-20\n---\nbody\n');
  });

  it('adds tags where the note had no frontmatter field, and quotes awkward values', () => {
    expect(setFrontmatterList('# Hi\n', 'tags', ['a', 'b'])).toBe('---\ntags:\n  - a\n  - b\n---\n# Hi\n');
    expect(setFrontmatterList('---\ndate: 2026-12-24\n---\nbody\n', 'tags', ['a b: c'])).toContain('- "a b: c"');
  });

  it('removes the field when the list is empty', () => {
    expect(setFrontmatterList('---\ndate: 2026-12-24\ntags: [工作]\n---\nbody\n', 'tags', [])).toBe('---\ndate: 2026-12-24\n---\nbody\n');
  });
});
