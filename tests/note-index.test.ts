import { describe, expect, it } from 'vitest';
import {
  JournalIndex,
  countWords,
  extractCover,
  frontmatterTagList,
  labelsToTags,
  mergeMoodTags,
  tagFieldKey,
  extractExcerpt,
  extractTags,
  extractTitle,
  parseJournalNote,
  resolveEntryDate,
  stripMarkdown,
  type NoteSource,
} from '../src/note-index';
import { parseFrontmatter, splitFrontmatter } from '../src/frontmatter';

const options = { dateFormat: 'YYYY-MM-DD', dateField: 'date' };

function source(over: Partial<NoteSource> = {}): NoteSource {
  return {
    path: 'Timeline/Daily/2026-12-19.md',
    basename: '2026-12-19',
    content: '',
    mtime: 100,
    ...over,
  };
}

describe('frontmatter', () => {
  it('splits a leading YAML block from the body', () => {
    const { frontmatter, body } = splitFrontmatter('---\ntitle: Hi\n---\n\nBody');
    expect(frontmatter).toBe('title: Hi');
    expect(body).toBe('\nBody');
  });

  it('returns the whole content as body when there is no frontmatter', () => {
    const { frontmatter, body } = splitFrontmatter('# Just a note');
    expect(frontmatter).toBeNull();
    expect(body).toBe('# Just a note');
  });

  it('parses YAML frontmatter into an object', () => {
    const fm = parseFrontmatter('---\ntitle: Hello\ntags: [a, b]\nfavorite: true\n---\nbody');
    expect(fm.title).toBe('Hello');
    expect(fm.tags).toEqual(['a', 'b']);
    expect(fm.favorite).toBe(true);
  });

  it('tolerates invalid or non-object YAML', () => {
    expect(parseFrontmatter('---\n: : :\n---\nbody')).toEqual({});
    expect(parseFrontmatter('---\n- a\n- b\n---\nbody')).toEqual({});
  });
});

describe('markdown helpers', () => {
  it('strips headings, emphasis, links and embeds', () => {
    const text = stripMarkdown('# Title\n\n**bold** and _italic_\n\n![[a.png]] ![](b.jpg) [[Page|alias]] [text](url)');
    expect(text).not.toContain('#');
    expect(text).not.toContain('a.png');
    expect(text).toContain('bold');
    expect(text).toContain('italic');
    expect(text).toContain('alias');
    expect(text).toContain('text');
  });

  it('removes fenced code blocks', () => {
    expect(stripMarkdown('before\n```js\nconst a = 1;\n```\nafter').trim()).toBe('before after');
  });

  it('drops task-list checkboxes and keeps the task text', () => {
    expect(stripMarkdown('- [ ] 买菜\n- [x] 做饭\n- [ ] ')).toBe('买菜 做饭');
  });

  it('removes horizontal rules, table separators and table pipes', () => {
    expect(stripMarkdown('a\n\n---\n\n| 项目 | 值 |\n| --- | --- |\n| 体重 | 62 |')).toBe(
      'a 项目 值 体重 62',
    );
  });

  it('drops a leading heading that repeats the title', () => {
    const body = '# 2027-01-01\n\n## 今日三件事\n\n- [ ] \n\n## 小结\n';
    expect(extractExcerpt(body, 140, '2027-01-01')).toBe('今日三件事 小结');
  });
  it('extracts a short excerpt unchanged', () => {
    expect(extractExcerpt('Hello world')).toBe('Hello world');
  });

  it('truncates long excerpts with an ellipsis', () => {
    const long = 'word '.repeat(100);
    const excerpt = extractExcerpt(long, 20);
    expect(excerpt.length).toBeLessThanOrEqual(21);
    expect(excerpt.endsWith('…')).toBe(true);
  });

  it('extracts frontmatter tags from arrays and strings', () => {
    expect(extractTags('', { tags: ['Work', 'life'] })).toEqual(['Work', 'life']);
    expect(extractTags('', { tags: 'work, life' })).toEqual(['work', 'life']);
    expect(extractTags('', { tag: '#single' })).toEqual(['single']);
  });

  it('extracts inline tags and de-duplicates case-insensitively', () => {
    const tags = extractTags('今天 #生活 很好 #Life, 还有 #life 和 #work', null);
    expect(tags).toEqual(['生活', 'Life', 'work']);
  });

  it('ignores headings and bare hash characters', () => {
    expect(extractTags('# Heading\n\n## Sub heading\nplain # yes', null)).toEqual([]);
    expect(extractTags('text #data here', null)).toEqual(['data']);
  });

  it('extracts a cover from frontmatter first', () => {
    expect(extractCover('![[photo.png]]', { cover: 'assets/cover.jpg' })).toBe('assets/cover.jpg');
  });

  it('prefers the banner property and understands built-in banner refs', () => {
    expect(extractCover('![[photo.png]]', { banner: 'a-timeline:sea' })).toBe('a-timeline:sea');
    expect(extractCover('', { banner: '![[assets/sky.svg]]' })).toBe('assets/sky.svg');
    expect(extractCover('', { banner: '[[assets/sky.svg|300]]' })).toBe('assets/sky.svg');
    expect(extractCover('', { cover: 'assets/cover.jpg', banner: '   ' })).toBe('assets/cover.jpg');
  });

  it('extracts the first wiki image embed', () => {
    expect(extractCover('text ![[notes.pdf]] then ![[photos/a.png|200]]', null)).toBe('photos/a.png');
  });

  it('extracts markdown image links and http covers', () => {
    expect(extractCover('![alt](assets/a.jpg "title")', null)).toBe('assets/a.jpg');
    expect(extractCover('![](https://example.com/a.png)', null)).toBe('https://example.com/a.png');
  });

  it('returns null when there is no image', () => {
    expect(extractCover('no images here ![[doc.pdf]]', null)).toBeNull();
  });

  it('prefers frontmatter title, then first heading, then fallback', () => {
    expect(extractTitle('# Heading', { title: 'FM Title' }, 'file')).toBe('FM Title');
    expect(extractTitle('intro\n## The Heading ##', {}, 'file')).toBe('The Heading');
    expect(extractTitle('no heading', {}, 'file')).toBe('file');
  });

  it('counts CJK characters and latin words', () => {
    expect(countWords('你好世界')).toBe(4);
    expect(countWords('hello world')).toBe(2);
    expect(countWords('你好 hello world')).toBe(4);
    expect(countWords('# Heading\n\n```\ncode\n```')).toBe(1);
  });
});

describe('date resolution', () => {
  it('uses the configured frontmatter field first', () => {
    const src = source({ content: '---\ndate: 2026-01-05\n---\nbody' });
    expect(resolveEntryDate(src, options)).toBe('2026-01-05');
  });

  it('falls back to the date field when a custom field is missing', () => {
    const src = source({ content: '---\ndate: 2026-01-05\n---\nbody' });
    expect(resolveEntryDate(src, { dateFormat: 'YYYY-MM-DD', dateField: 'created' })).toBe('2026-01-05');
  });

  it('uses the configured custom field', () => {
    const src = source({ content: '---\ncreated: 2026-02-03\n---\nbody' });
    expect(resolveEntryDate(src, { dateFormat: 'YYYY-MM-DD', dateField: 'created' })).toBe('2026-02-03');
  });

  it('falls back to the filename pattern', () => {
    const src = source({ content: '# No frontmatter' });
    expect(resolveEntryDate(src, options)).toBe('2026-12-19');
  });

  it('returns null when no date can be found', () => {
    const src = source({ path: 'Timeline/Inbox/ideas.md', basename: 'ideas', content: 'no date' });
    expect(resolveEntryDate(src, options)).toBeNull();
  });

  it('uses the path relative to the folder for nested date patterns', () => {
    const src = source({ path: 'Daily/2026/12/2026-12-19.md', basename: '2026-12-19', relativePath: '2026/12/2026-12-19', content: 'body' });
    expect(resolveEntryDate(src, { dateFormat: 'YYYY/MM/YYYY-MM-DD', dateField: 'date' })).toBe('2026-12-19');
  });
});

describe('parseJournalNote', () => {
  const rich = [
    '---',
    'title: 冬日散步',
    'date: 2026-12-18',
    'tags: [walk, 生活]',
    'favorite: true',
    'cover: assets/cover.jpg',
    '---',
    '',
    '# 标题',
    '',
    '今天和朋友去散步，很开心。 #生活 #walk',
    '',
    '![[assets/photo.png]]',
  ].join('\n');

  it('parses frontmatter fields and body content', () => {
    const entry = parseJournalNote(source({ content: rich }), options);
    expect(entry).not.toBeNull();
    if (!entry) return;
    expect(entry.date).toBe('2026-12-18');
    expect(entry.title).toBe('冬日散步');
    expect(entry.tags).toEqual(['walk', '生活']);
    expect(entry.favorite).toBe(true);
    expect(entry.cover).toBe('assets/cover.jpg');
    expect(entry.excerpt).toContain('今天和朋友去散步');
    expect(entry.wordCount).toBeGreaterThan(0);
    expect(entry.path).toBe('Timeline/Daily/2026-12-19.md');
    expect(entry.mtime).toBe(100);
  });

  it('builds a lower-cased search haystack', () => {
    const entry = parseJournalNote(source({ content: rich }), options);
    expect(entry?.searchText).toContain('冬日散步');
    expect(entry?.searchText).toContain('walk');
    expect(entry?.searchText).toContain('今天和朋友去散步');
  });

  it('accepts a pre-parsed frontmatter object', () => {
    const entry = parseJournalNote(
      source({ content: '# Body', frontmatter: { date: '2026-03-04', title: 'Provided' } }),
      options,
    );
    expect(entry?.date).toBe('2026-03-04');
    expect(entry?.title).toBe('Provided');
  });

  it('returns null for notes without a date', () => {
    expect(parseJournalNote(source({ basename: 'random', path: 'Notes/random.md', content: 'x' }), options)).toBeNull();
  });

  it('reads favorite from starred/star flags', () => {
    const a = parseJournalNote(source({ content: '---\nstarred: true\n---\nbody' }), options);
    const b = parseJournalNote(source({ content: '---\nstar: "true"\n---\nbody' }), options);
    expect(a?.favorite).toBe(true);
    expect(b?.favorite).toBe(true);
  });

  it('uses frontmatter excerpt when present', () => {
    const entry = parseJournalNote(
      source({ content: '---\nexcerpt: Custom summary\n---\n# body text' }),
      options,
    );
    expect(entry?.excerpt).toBe('Custom summary');
  });
});

describe('JournalIndex', () => {
  function entry(date: string, path: string) {
    return parseJournalNote(source({ path, basename: date, content: '---\ndate: ' + date + '\n---\n# body' }), options)!;
  }

  it('indexes sources and counts skipped notes', () => {
    const index = new JournalIndex();
    const result = index.rebuild(
      [
        source({ content: '---\ndate: 2026-01-01\n---\nbody' }),
        source({ basename: 'nope', path: 'Timeline/nope.md', content: 'nothing' }),
      ],
      options,
    );
    expect(result).toEqual({ indexed: 1, skipped: 1 });
    expect(index.count()).toBe(1);
    expect(index.dates()).toEqual(['2026-01-01']);
  });

  it('stores multiple entries for one date sorted by path', () => {
    const index = new JournalIndex();
    index.replaceAll([entry('2026-01-01', 'Daily/2026-01-01-b.md'), entry('2026-01-01', 'Daily/2026-01-01-a.md')]);
    expect(index.getByDate('2026-01-01').map((e) => e.path)).toEqual(['Daily/2026-01-01-a.md', 'Daily/2026-01-01-b.md']);
    expect(index.getPrimary('2026-01-01')?.path).toBe('Daily/2026-01-01-a.md');
  });

  it('returns all entries newest first', () => {
    const index = new JournalIndex();
    index.replaceAll([
      entry('2026-01-01', 'Daily/2026-01-01.md'),
      entry('2026-03-01', 'Daily/2026-03-01.md'),
      entry('2026-02-01', 'Daily/2026-02-01.md'),
    ]);
    expect(index.all().map((e) => e.date)).toEqual(['2026-03-01', '2026-02-01', '2026-01-01']);
  });

  it('replaces an existing entry when upserting the same path', () => {
    const index = new JournalIndex();
    index.replaceAll([entry('2026-01-01', 'Daily/a.md')]);
    const updated = { ...index.getByPath('Daily/a.md')!, title: 'Updated', date: '2026-01-02' };
    index.upsert(updated);
    expect(index.count()).toBe(1);
    expect(index.getByDate('2026-01-01')).toHaveLength(0);
    expect(index.getPrimary('2026-01-02')?.title).toBe('Updated');
  });

  it('removes entries by path', () => {
    const index = new JournalIndex();
    index.replaceAll([entry('2026-01-01', 'Daily/a.md'), entry('2026-01-01', 'Daily/b.md')]);
    expect(index.removePath('Daily/a.md')).toBe(true);
    expect(index.removePath('Daily/missing.md')).toBe(false);
    expect(index.getByDate('2026-01-01').map((e) => e.path)).toEqual(['Daily/b.md']);
    index.removePath('Daily/b.md');
    expect(index.dates()).toEqual([]);
  });

  it('notifies listeners on changes and supports unsubscribe', () => {
    const index = new JournalIndex();
    let calls = 0;
    const off = index.onDidChange(() => {
      calls += 1;
    });
    index.replaceAll([entry('2026-01-01', 'Daily/a.md')]);
    index.upsert({ ...index.getPrimary('2026-01-01')!, title: 'x' });
    index.removePath('Daily/a.md');
    expect(calls).toBe(3);
    off();
    index.replaceAll([]);
    expect(calls).toBe(3);
  });

  it('clears everything on clear()', () => {
    const index = new JournalIndex();
    index.replaceAll([entry('2026-01-01', 'Daily/a.md')]);
    index.clear();
    expect(index.count()).toBe(0);
    expect(index.getPrimary('2026-01-01')).toBeNull();
  });
});

describe('mood label tags', () => {
  it('reads frontmatter tag lists in either shape', () => {
    expect(frontmatterTagList(['life', '阅读'])).toEqual(['life', '阅读']);
    expect(frontmatterTagList('work, 阅读 #Life')).toEqual(['work', '阅读', 'Life']);
    expect(frontmatterTagList(undefined)).toEqual([]);
  });

  it('converts mood labels into Obsidian-safe tags', () => {
    expect(labelsToTags(['工作', '#学习', '读书 打卡', '  '])).toEqual(['工作', '学习', '读书-打卡']);
    expect(labelsToTags(['Work', 'work'])).toEqual(['Work']);
  });

  it('merges new labels in and drops labels that were removed', () => {
    expect(mergeMoodTags(['工作日', '努力', 'up'], [], ['工作', '学习'])).toEqual([
      '工作日',
      '努力',
      'up',
      '工作',
      '学习',
    ]);
    // previously-added mood label removed from the record -> dropped from note tags, unrelated tags stay
    expect(mergeMoodTags(['工作日', '工作', '学习'], ['工作', '学习'], ['学习'])).toEqual(['工作日', '学习']);
    // no change
    expect(mergeMoodTags(['工作', '学习'], ['工作'], ['工作', '学习'])).toEqual(['工作', '学习']);
  });
});

describe('tagFieldKey', () => {
  it('uses the singular tag field when that is the only one present', () => {
    expect(tagFieldKey({ tag: 'work' })).toBe('tag');
    expect(tagFieldKey({ tags: ['work'] })).toBe('tags');
    expect(tagFieldKey({ tags: ['work'], tag: 'old' })).toBe('tags');
    expect(tagFieldKey({})).toBe('tags');
    expect(tagFieldKey(null)).toBe('tags');
  });
});
