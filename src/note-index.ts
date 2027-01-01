import type { JournalEntry } from './types';
import { parseDateFromFileName, parseDateValue } from './date-utils';
import { parseFrontmatter, splitFrontmatter } from './frontmatter';

export interface NoteSource {
  path: string;
  basename: string;
  content: string;
  mtime: number;
  /** Parsed frontmatter from Obsidian's metadata cache when available. */
  frontmatter?: Record<string, unknown> | null;
  /** Path relative to the daily folder, without extension (for nested date patterns). */
  relativePath?: string;
}

export interface ParseOptions {
  dateFormat: string;
  dateField: string;
}

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i;
const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af]/g;
const DEFAULT_EXCERPT_LENGTH = 140;
const INLINE_TAG_RE = /(^|[\s(])#([\p{L}\p{N}_][\p{L}\p{N}_/-]*)/gu;

export function isTruthyFlag(value: unknown): boolean {
  return value === true || value === 'true' || value === 1;
}

/**
 * Reduce Markdown to the plain prose a card excerpt should show: no code fences, images,
 * link syntax, task checkboxes, list bullets, table pipes, rules or inline emphasis markers.
 * Empty task items (`- [ ]` with nothing after it) disappear completely instead of leaving
 * a row of `[ ] [ ] [ ]` behind.
 */
export function stripMarkdown(markdown: string): string {
  return markdown
    // fenced code blocks and HTML comments carry no prose
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    // images / embeds are dropped, links keep their text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/!\[\[[^\]]*\]\]/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2')
    .replace(/\[\^[^\]]+\]/g, ' ')
    // table pipes become spaces, then separator rows / horizontal rules are dropped
    .replace(/\|/g, ' ')
    .replace(/^[ \t]*:?-{2,}:?(?:[ \t]+:?-{2,}:?)*[ \t]*$/gm, ' ')
    .replace(/^[ \t]*(?:[-*_][ \t]*){3,}$/gm, ' ')
    // headings and blockquotes keep their text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    // task list markers: drop the checkbox, keep the task text (empty ones vanish)
    .replace(/^\s*(?:[-*+]|\d+[.)])\s+\[[ xX~-]\]\s*/gm, '')
    // remaining list markers
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    // inline emphasis / code / strikethrough markers
    .replace(/[*_`~]/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Drop the leading heading when it just repeats the note title (the card already shows it). */
function dropLeadingTitleHeading(body: string, title: string): string {
  const wanted = title.trim().toLowerCase();
  if (!wanted) return body;
  const lines = body.split('\n');
  let at = 0;
  while (at < lines.length && lines[at].trim() === '') at += 1;
  const heading = /^#{1,6}\s+(.+?)\s*#*\s*$/.exec(lines[at] ?? '');
  if (heading && heading[1].trim().toLowerCase() === wanted) lines[at] = '';
  return lines.join('\n');
}

export function extractExcerpt(
  body: string,
  maxLength: number = DEFAULT_EXCERPT_LENGTH,
  title?: string,
): string {
  const text = stripMarkdown(title ? dropLeadingTitleHeading(body, title) : body);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

export function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/, '').replace(/[.,;:!?]+$/, '').trim();
}

/** Tags stored in frontmatter (`tags` / `tag`, string or list) in their original spelling. */
export function frontmatterTagList(value: unknown): string[] {
  const out: string[] = [];
  const add = (raw: string): void => {
    const tag = normalizeTag(raw);
    if (!tag) return;
    if (!out.some((existing) => existing.toLowerCase() === tag.toLowerCase())) out.push(tag);
  };
  if (typeof value === 'string') {
    for (const part of value.split(/[,\s]+/)) add(part);
  } else if (Array.isArray(value)) {
    for (const item of value) if (typeof item === 'string') add(item);
  }
  return out;
}

/** Which frontmatter key holds the note's tags: `tag` when only the singular field is used. */
export function tagFieldKey(frontmatter: Record<string, unknown> | null | undefined): 'tags' | 'tag' {
  if (frontmatter && frontmatter.tags === undefined && frontmatter.tag !== undefined) return 'tag';
  return 'tags';
}

/** Turn mood labels ("工作", "读书 打卡") into Obsidian-safe tags (no spaces, no leading #). */
export function labelsToTags(labels: readonly string[]): string[] {
  const out: string[] = [];
  for (const label of labels) {
    const tag = normalizeTag(label).replace(/\s+/g, '-');
    if (!tag) continue;
    if (!out.some((existing) => existing.toLowerCase() === tag.toLowerCase())) out.push(tag);
  }
  return out;
}

/**
 * Merge mood-record labels into a note's frontmatter tag list:
 * new labels are appended, labels that were dropped from the record are removed,
 * and unrelated note tags are left untouched.
 */
export function mergeMoodTags(
  existing: readonly string[],
  previousLabels: readonly string[],
  nextLabels: readonly string[],
): string[] {
  const previous = labelsToTags(previousLabels).map((tag) => tag.toLowerCase());
  const next = labelsToTags(nextLabels);
  const nextKeys = new Set(next.map((tag) => tag.toLowerCase()));
  const out: string[] = [];
  const seen = new Set<string>();
  for (const tag of existing) {
    const key = tag.toLowerCase();
    if (previous.includes(key) && !nextKeys.has(key)) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(tag);
  }
  for (const tag of next) {
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(tag);
  }
  return out;
}

export function extractTags(body: string, frontmatter: Record<string, unknown> | null | undefined): string[] {
  const tags = new Map<string, string>();
  const add = (raw: string): void => {
    const tag = normalizeTag(raw);
    if (!tag) return;
    const key = tag.toLowerCase();
    if (!tags.has(key)) tags.set(key, tag);
  };
  for (const tag of frontmatterTagList(frontmatter?.tags ?? frontmatter?.tag)) add(tag);
  INLINE_TAG_RE.lastIndex = 0;
  let match: RegExpExecArray | null = INLINE_TAG_RE.exec(body);
  while (match !== null) {
    add(match[2]);
    match = INLINE_TAG_RE.exec(body);
  }
  return [...tags.values()];
}

function cleanLinkTarget(value: string): string {
  return value.trim().replace(/^!?\[\[|\]\]$/g, '').split('|')[0].trim().replace(/^<|>$/g, '');
}

export function extractCover(body: string, frontmatter: Record<string, unknown> | null | undefined): string | null {
  // `banner` (Obsidian Banners convention, e.g. banner: "![[img.svg]]" or "a-timeline:sea") wins,
  // then the older cover/image/thumbnail fields.
  const candidates = [frontmatter?.banner, frontmatter?.cover, frontmatter?.image, frontmatter?.thumbnail];
  for (const candidate of candidates) {
    const value: unknown = Array.isArray(candidate) ? (candidate as unknown[])[0] : candidate;
    if (typeof value === 'string' && value.trim()) return cleanLinkTarget(value);
  }
  const wikiEmbed = /!\[\[([^\]]+)\]\]/g;
  let match: RegExpExecArray | null = wikiEmbed.exec(body);
  while (match !== null) {
    const target = match[1].split('|')[0].trim();
    if (IMAGE_EXT.test(target)) return target;
    match = wikiEmbed.exec(body);
  }
  const markdownImage = /!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g;
  match = markdownImage.exec(body);
  while (match !== null) {
    const target = cleanLinkTarget(match[1]);
    if (IMAGE_EXT.test(target) || /^https?:\/\//i.test(target)) return target;
    match = markdownImage.exec(body);
  }
  return null;
}

export function extractTitle(
  body: string,
  frontmatter: Record<string, unknown> | null | undefined,
  fallback: string,
): string {
  const frontmatterTitle = frontmatter?.title;
  if (typeof frontmatterTitle === 'string' && frontmatterTitle.trim()) return frontmatterTitle.trim();
  const heading = /^#{1,6}\s+(.+?)\s*#*\s*$/m.exec(body);
  if (heading && heading[1].trim()) return heading[1].trim();
  return fallback;
}

export function countWords(markdown: string): number {
  const text = stripMarkdown(markdown);
  const cjk = (text.match(CJK_RE) || []).length;
  const latin = (text.replace(CJK_RE, ' ').match(/[A-Za-z0-9][A-Za-z0-9'_-]*/g) || []).length;
  return cjk + latin;
}

export function resolveEntryDate(
  source: NoteSource,
  options: ParseOptions,
  frontmatter?: Record<string, unknown> | null,
): string | null {
  const parsed = frontmatter ?? source.frontmatter ?? parseFrontmatter(source.content);
  if (parsed) {
    const configured = options.dateField ? parseDateValue(parsed[options.dateField]) : null;
    if (configured) return configured;
    if (options.dateField !== 'date') {
      const fallbackField = parseDateValue(parsed.date);
      if (fallbackField) return fallbackField;
    }
  }
  if (source.relativePath) {
    const fromRelative = parseDateFromFileName(source.relativePath, options.dateFormat);
    if (fromRelative) return fromRelative;
  }
  return parseDateFromFileName(source.basename, options.dateFormat);
}

export function parseJournalNote(source: NoteSource, options: ParseOptions): JournalEntry | null {
  const frontmatter = source.frontmatter ?? parseFrontmatter(source.content);
  const date = resolveEntryDate(source, options, frontmatter);
  if (!date) return null;
  const { body } = splitFrontmatter(source.content);
  const title = extractTitle(body, frontmatter, source.basename);
  const frontmatterExcerpt =
    typeof frontmatter.excerpt === 'string'
      ? frontmatter.excerpt.trim()
      : typeof frontmatter.summary === 'string'
        ? frontmatter.summary.trim()
        : '';
  const excerpt = stripMarkdown(frontmatterExcerpt) || extractExcerpt(body, DEFAULT_EXCERPT_LENGTH, title);
  const tags = extractTags(body, frontmatter);
  const favorite =
    isTruthyFlag(frontmatter.favorite) || isTruthyFlag(frontmatter.starred) || isTruthyFlag(frontmatter.star);
  const cover = extractCover(body, frontmatter);
  const wordCount = countWords(body);
  const searchText = [title, excerpt, body, tags.join(' ')].join('\n').toLowerCase();
  return {
    path: source.path,
    basename: source.basename,
    date,
    title,
    excerpt,
    tags,
    favorite,
    cover,
    wordCount,
    mtime: source.mtime,
    searchText,
  };
}

function compareEntries(a: JournalEntry, b: JournalEntry): number {
  return a.path.localeCompare(b.path);
}

/**
 * In-memory index of journal entries, keyed by date and path.
 * Pure data structure: the plugin feeds it parsed sources and subscribes to changes.
 */
export class JournalIndex {
  private byDate = new Map<string, JournalEntry[]>();
  private byPath = new Map<string, JournalEntry>();
  private listeners = new Set<() => void>();

  clear(): void {
    this.byDate.clear();
    this.byPath.clear();
  }

  replaceAll(entries: JournalEntry[]): void {
    this.clear();
    for (const entry of entries) this.insert(entry);
    this.notify();
  }

  rebuild(sources: NoteSource[], options: ParseOptions): { indexed: number; skipped: number } {
    const entries: JournalEntry[] = [];
    let skipped = 0;
    for (const source of sources) {
      const entry = parseJournalNote(source, options);
      if (entry) entries.push(entry);
      else skipped += 1;
    }
    this.replaceAll(entries);
    return { indexed: entries.length, skipped };
  }

  upsert(entry: JournalEntry): void {
    this.removeFromDate(this.byPath.get(entry.path));
    this.insert(entry);
    this.notify();
  }

  removePath(path: string): boolean {
    const existing = this.byPath.get(path);
    if (!existing) return false;
    this.removeFromDate(existing);
    this.byPath.delete(path);
    this.notify();
    return true;
  }

  private removeFromDate(entry: JournalEntry | undefined): void {
    if (!entry) return;
    const list = this.byDate.get(entry.date);
    if (!list) return;
    const next = list.filter((item) => item.path !== entry.path);
    if (next.length > 0) this.byDate.set(entry.date, next);
    else this.byDate.delete(entry.date);
  }

  private insert(entry: JournalEntry): void {
    this.byPath.set(entry.path, entry);
    const list = this.byDate.get(entry.date) ?? [];
    const next = [...list.filter((item) => item.path !== entry.path), entry].sort(compareEntries);
    this.byDate.set(entry.date, next);
  }

  getByDate(date: string): JournalEntry[] {
    return [...(this.byDate.get(date) ?? [])];
  }

  getPrimary(date: string): JournalEntry | null {
    return this.byDate.get(date)?.[0] ?? null;
  }

  getByPath(path: string): JournalEntry | null {
    return this.byPath.get(path) ?? null;
  }

  all(): JournalEntry[] {
    return [...this.byPath.values()].sort(
      (a, b) => b.date.localeCompare(a.date) || compareEntries(a, b),
    );
  }

  dates(): string[] {
    return [...this.byDate.keys()].sort();
  }

  count(): number {
    return this.byPath.size;
  }

  onDidChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(): void {
    for (const listener of [...this.listeners]) listener();
  }
}
