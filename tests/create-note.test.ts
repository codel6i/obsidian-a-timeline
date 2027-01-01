import { describe, expect, it } from 'vitest';
import {
  buildDailyNotePath,
  buildDefaultDailyNoteContent,
  expandTemplate,
  withDefaultBanner,
} from '../src/create-note';

describe('expandTemplate', () => {
  it('replaces date and title placeholders', () => {
    expect(expandTemplate('# {{date}}\n\nTitle: {{title}}', '2026-12-19', '2026-12-19')).toBe(
      '# 2026-12-19\n\nTitle: 2026-12-19',
    );
  });

  it('tolerates whitespace inside braces', () => {
    expect(expandTemplate('{{ date }} {{title}}', '2026-01-02', 'T')).toBe('2026-01-02 T');
  });

  it('leaves unknown placeholders alone', () => {
    expect(expandTemplate('{{time}} {{date}} {{other}}', '2026-01-02', 'T')).toBe(
      '{{time}} 2026-01-02 {{other}}',
    );
  });
});

describe('buildDailyNotePath', () => {
  it('joins folder and formatted date', () => {
    expect(buildDailyNotePath('Timeline/Daily', 'YYYY-MM-DD', '2026-12-19')).toBe(
      'Timeline/Daily/2026-12-19.md',
    );
  });

  it('creates nested folders when the pattern contains slashes', () => {
    expect(buildDailyNotePath('Journal', 'YYYY/MM/YYYY-MM-DD', '2026-12-19')).toBe(
      'Journal/2026/12/2026-12-19.md',
    );
  });

  it('supports the vault root', () => {
    expect(buildDailyNotePath('', 'YYYY-MM-DD', '2026-12-19')).toBe('2026-12-19.md');
    expect(buildDailyNotePath(' / ', 'YYYY-MM-DD', '2026-12-19')).toBe('2026-12-19.md');
  });

  it('normalizes backslashes and duplicate slashes', () => {
    expect(buildDailyNotePath('Timeline\\Daily//Notes', 'YYYY-MM-DD', '2026-12-19')).toBe(
      'Timeline/Daily/Notes/2026-12-19.md',
    );
  });

  it('falls back to YYYY-MM-DD for an empty pattern', () => {
    expect(buildDailyNotePath('Daily', '', '2026-12-19')).toBe('Daily/2026-12-19.md');
  });
});

describe('buildDefaultDailyNoteContent', () => {
  it('writes frontmatter date and a heading', () => {
    expect(buildDefaultDailyNoteContent('2026-12-19')).toBe('---\ndate: 2026-12-19\n---\n\n# 2026-12-19\n\n');
  });

  it('adds a banner field when a default banner is configured', () => {
    expect(buildDefaultDailyNoteContent('2026-12-19', 'a-timeline:sea')).toBe(
      '---\ndate: 2026-12-19\nbanner: "a-timeline:sea"\n---\n\n# 2026-12-19\n\n',
    );
    expect(buildDefaultDailyNoteContent('2026-12-19', '')).toBe(buildDefaultDailyNoteContent('2026-12-19'));
  });
});

describe('withDefaultBanner', () => {
  it('adds the banner field when the note has none', () => {
    expect(withDefaultBanner('# Hi\n', 'a-timeline:sea')).toBe('---\nbanner: "a-timeline:sea"\n---\n# Hi\n');
    expect(withDefaultBanner('---\ndate: 2026-12-19\n---\nbody\n', 'a-timeline:sea')).toBe(
      '---\ndate: 2026-12-19\nbanner: "a-timeline:sea"\n---\nbody\n',
    );
  });

  it('keeps a banner that the template already defines', () => {
    const content = '---\nbanner: "a-timeline:night"\n---\nbody\n';
    expect(withDefaultBanner(content, 'a-timeline:sea')).toBe(content);
  });

  it('is a no-op without a default banner', () => {
    expect(withDefaultBanner('# Hi\n', '')).toBe('# Hi\n');
    expect(withDefaultBanner('# Hi\n', null)).toBe('# Hi\n');
    expect(withDefaultBanner('# Hi\n', '   ')).toBe('# Hi\n');
  });
});
