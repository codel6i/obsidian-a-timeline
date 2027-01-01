#!/usr/bin/env node
/**
 * Fixture self-check for the local A Timeline test vault.
 * Runs in plain Node (no dependencies): validates the installed plugin files,
 * the year/month daily-note fixtures, cover links, template and mood metadata.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..');
const vaultRoot = resolve(process.argv[2] ?? process.env.A_TIMELINE_VAULT ?? join(repoRoot, '..', 'a-timeline-test-vault'));
const failures = [];

function check(label, ok, detail = '') {
  if (ok) console.log('PASS  ' + label + (detail ? ' — ' + detail : ''));
  else {
    failures.push(label + (detail ? ': ' + detail : ''));
    console.error('FAIL  ' + label + (detail ? ' — ' + detail : ''));
  }
}

function readJson(relativePath, fallback = null) {
  const full = join(vaultRoot, relativePath);
  if (!existsSync(full)) return fallback;
  try {
    return JSON.parse(readFileSync(full, 'utf8'));
  } catch (error) {
    failures.push('Invalid JSON: ' + relativePath + ' (' + error.message + ')');
    return fallback;
  }
}

function isValidIsoDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Build a date regex from a pattern like YYYY/MM/YYYY-MM-DD (same tokens as the plugin). */
function patternToRegex(pattern) {
  const tokens = [];
  let source = '^';
  let index = 0;
  while (index < pattern.length) {
    const rest = pattern.slice(index);
    const token = ['YYYY', 'YY', 'MM', 'M', 'DD', 'D'].find((candidate) => rest.startsWith(candidate));
    if (token) {
      tokens.push(token);
      source += token === 'YYYY' ? '(\\d{4})' : token === 'YY' ? '(\\d{2})' : token === 'MM' || token === 'DD' ? '(\\d{2})' : '(\\d{1,2})';
      index += token.length;
    } else {
      source += escapeRegExp(pattern[index]);
      index += 1;
    }
  }
  return { regex: new RegExp(source), tokens };
}

function parsePatternDate(name, pattern) {
  if (!pattern) return null;
  const { regex, tokens } = patternToRegex(pattern);
  const match = regex.exec(name);
  if (!match) return null;
  let year = 0;
  let month = 0;
  let day = 0;
  tokens.forEach((token, i) => {
    const value = Number(match[i + 1]);
    if (token === 'YYYY') year = value;
    else if (token === 'YY') year = 2000 + value;
    else if (token === 'MM' || token === 'M') month = value;
    else if (token === 'DD' || token === 'D') day = value;
  });
  if (!year || !month || !day) return null;
  const iso = String(year).padStart(4, '0') + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
  return isValidIsoDate(iso) ? iso : null;
}

function walkMarkdown(rootDir, relative = '') {
  const out = [];
  const dir = relative ? join(rootDir, relative) : rootDir;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = relative ? relative + '/' + entry.name : entry.name;
    if (entry.isDirectory()) out.push(...walkMarkdown(rootDir, rel));
    else if (entry.name.endsWith('.md')) out.push(rel);
  }
  return out.sort();
}

function frontmatterDate(content) {
  if (!content.startsWith('---')) return null;
  const end = content.indexOf('\n---', 3);
  if (end < 0) return null;
  const block = content.slice(3, end);
  const m = /^date:\s*['"]?(\d{4}-\d{2}-\d{2})['"]?/m.exec(block);
  return m && isValidIsoDate(m[1]) ? m[1] : null;
}

// ---------------------------------------------------------------- plugin files
const pluginDir = '.obsidian/plugins/a-timeline';
const pluginManifest = readJson(pluginDir + '/manifest.json');
check(
  'Plugin manifest',
  Boolean(pluginManifest) && pluginManifest.id === 'a-timeline' && pluginManifest.name === 'A Timeline',
  pluginManifest ? pluginManifest.name + ' v' + pluginManifest.version : 'missing',
);
const mainJs = join(vaultRoot, pluginDir, 'main.js');
const stylesCss = join(vaultRoot, pluginDir, 'styles.css');
check(
  'main.js bundle present with both view types',
  existsSync(mainJs) &&
    readFileSync(mainJs, 'utf8').includes('a-timeline-calendar') &&
    readFileSync(mainJs, 'utf8').includes('a-timeline-timeline'),
);
const stylesText = existsSync(stylesCss) ? readFileSync(stylesCss, 'utf8') : '';
check(
  'styles.css present with 0.2 UI + button-height fix',
  stylesText.includes('a-tl-mood-trend') &&
    stylesText.includes('a-tl-mood-options') &&
    stylesText.includes(':where(.a-tl-view, .a-tl-modal) button') &&
    stylesText.includes('height: auto') &&
    stylesText.includes('.workspace-leaf-content .view-content.a-tl-view.a-tl-timeline-view') &&
    stylesText.includes('.a-tl-timeline-view.is-topbar-collapsed .a-tl-tl-collapsible') &&
    stylesText.includes('.a-tl-timeline-view.is-topbar-collapsed .a-tl-tl-heading') &&
    stylesText.includes('.a-tl-tl-collapsed-hint') &&
    stylesText.includes('.a-tl-timeline-rail') &&
    stylesText.includes('.a-tl-rail-node') &&
    stylesText.includes('.a-tl-rail-curve'),
);
const snippetPath = join(vaultRoot, '.obsidian', 'snippets', 'timeline-folder-icons.css');
const snippetText = existsSync(snippetPath) ? readFileSync(snippetPath, 'utf8') : '';
const appearance = readJson('.obsidian/appearance.json', {});
check(
  'Folder icon CSS snippet exists, covers year/month folders and is enabled',
  snippetText.includes('data-path="Timeline/Daily/2026"] .nav-folder-title-content::before') &&
    snippetText.includes('data-path="Timeline/Daily/2026/12"] .nav-folder-title-content::before') &&
    snippetText.includes('data:image/svg+xml;base64,') &&
    Array.isArray(appearance.enabledCssSnippets) &&
    appearance.enabledCssSnippets.includes('timeline-folder-icons'),
);
const communityPlugins = readJson('.obsidian/community-plugins.json', []);
check(
  'community-plugins.json enables a-timeline',
  Array.isArray(communityPlugins) && communityPlugins.includes('a-timeline'),
);
const pluginData = readJson(pluginDir + '/data.json', {});
check(
  'Plugin settings point at the fixture folders and nested date format',
  pluginData.dailyFolder === 'Timeline/Daily' &&
    pluginData.metadataPath === 'Timeline/timeline-metadata.json' &&
    pluginData.templatePath === 'Templates/Daily.md' &&
    pluginData.dateFormat === 'YYYY/MM/YYYY-MM-DD',
  String(pluginData.dateFormat),
);

const mainJsText = readFileSync(mainJs, 'utf8');
check(
  'Bundle ships built-in SVG banners (a-timeline: refs)',
  mainJsText.includes('a-timeline:') && mainJsText.includes('data:image/svg+xml;charset=utf-8,'),
);
check('Styles include banner modal + gallery building blocks', stylesText.includes('.a-tl-banner-grid') && stylesText.includes('.a-tl-banner-thumb') && stylesText.includes('.a-tl-banner-gallery'));

// ---------------------------------------------------------------- daily notes
const dailyRelative = 'Timeline/Daily';
const dailyDir = join(vaultRoot, dailyRelative);
const dailyFiles = existsSync(dailyDir) ? walkMarkdown(dailyDir) : [];
check('Daily folder has 15 markdown files', dailyFiles.length === 15, String(dailyFiles.length));

const entries = [];
const skipped = [];
for (const relative of dailyFiles) {
  const content = readFileSync(join(dailyDir, relative), 'utf8');
  const relativeNoExt = relative.slice(0, -3);
  const basenameNoExt = relativeNoExt.slice(relativeNoExt.lastIndexOf('/') + 1);
  const date = frontmatterDate(content) ?? parsePatternDate(relativeNoExt, pluginData.dateFormat) ?? parsePatternDate(basenameNoExt, pluginData.dateFormat);
  if (date) entries.push({ file: relative, date, content });
  else skipped.push(relative);
}
check('13 notes resolve to a date', entries.length === 13, String(entries.length));
check('2 notes are skipped (no date / invalid date)', skipped.sort().join(',') === '2026-02-30.md,ideas.md', skipped.join(', '));

const folderCounts = new Map();
for (const entry of entries) {
  const folder = entry.file.split('/').slice(0, 2).join('/');
  folderCounts.set(folder, (folderCounts.get(folder) ?? 0) + 1);
}
check(
  'Year/month folder layout (2026/12:7, 2026/11:2, 2026/10:2, 2025/12:1, 2024/12:1)',
  entries.every((e) => /^\d{4}\/\d{2}\//.test(e.file)) &&
    [...folderCounts.entries()].map(([k, v]) => k + ':' + v).sort().join(' ') === '2024/12:1 2025/12:1 2026/10:2 2026/11:2 2026/12:7',
  [...folderCounts.entries()].map(([k, v]) => k + ':' + v).join(' '),
);

const byDate = new Map();
for (const entry of entries) {
  const list = byDate.get(entry.date) ?? [];
  list.push(entry);
  byDate.set(entry.date, list);
}
check('Multi-note day 2026-12-12 has 2 entries in 2026/12', (byDate.get('2026-12-12') ?? []).length === 2 && (byDate.get('2026-12-12') ?? []).every((e) => e.file.startsWith('2026/12/')));
check('Frontmatter date wins for 2026/12/2026-12-10.md -> 2026-12-11', (byDate.get('2026-12-11') ?? []).length === 1 && !byDate.has('2026-12-10'));
check('Missing date 2026-12-18 is free in 2026/12 for create-note testing', !existsSync(join(dailyDir, '2026', '12', '2026-12-18.md')));
check('On this day (12-20) has 2 earlier years', entries.filter((e) => e.date.slice(5) === '12-20' && e.date < '2026-12-20').length === 2);

// cover references
const imageRefs = [];
for (const entry of entries) {
  for (const m of entry.content.matchAll(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) {
    const target = m[1].trim();
    if (/\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i.test(target)) imageRefs.push({ file: entry.file, target });
  }
  for (const m of entry.content.matchAll(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g)) {
    const target = m[1].trim();
    if (/\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i.test(target)) imageRefs.push({ file: entry.file, target });
  }
}
const missingImages = imageRefs.filter((ref) => (/^https?:/i.test(ref.target) ? false : !existsSync(join(vaultRoot, ref.target))));
check('All cover image links resolve', imageRefs.length >= 4 && missingImages.length === 0, imageRefs.length + ' links');
check('Outside-folder note exists but is outside dailyFolder', existsSync(join(vaultRoot, 'Outside', '2026-12-01.md')) && pluginData.dailyFolder === 'Timeline/Daily');

const bannerNotes = entries.filter((entry) => /^banner:/m.test(entry.content));
check(
  'Fixture notes carry banner frontmatter (built-in ref + svg link)',
  bannerNotes.length === 2 &&
    entries.some((entry) => /^banner:\s*['"]?a-timeline:sea['"]?\s*$/m.test(entry.content)) &&
    entries.some((entry) => /^banner:\s*['"]?!\[\[assets\/cover-sun\.svg\]\]['"]?\s*$/m.test(entry.content)),
  bannerNotes.map((entry) => entry.file).join(', '),
);

// ---------------------------------------------------------------- template
const templatePath = join(vaultRoot, 'Templates', 'Daily.md');
const template = existsSync(templatePath) ? readFileSync(templatePath, 'utf8') : '';
check('Template has {{date}} and {{title}} placeholders', template.includes('{{date}}') && template.includes('{{title}}'));

// ---------------------------------------------------------------- mood metadata
const metadata = readJson('Timeline/timeline-metadata.json');
const moods = metadata && typeof metadata.moods === 'object' ? metadata.moods : {};
const moodDates = Object.keys(moods).sort();
check('Mood metadata has 12 records', moodDates.length === 12, String(moodDates.length));
check('Every mood key is a valid ISO date', moodDates.every(isValidIsoDate));
check(
  'Every mood record has a valid score/labels/note',
  moodDates.every(
    (date) =>
      [-2, -1, 0, 1, 2].includes(moods[date].score) &&
      Array.isArray(moods[date].labels) &&
      typeof moods[date].note === 'string',
  ),
);
const scores = new Set(moodDates.map((d) => moods[d].score));
check('All five mood levels are represented', scores.size === 5, [...scores].sort().join(','));

function computeStreak(today) {
  let cursor = today;
  if (!moods[cursor]) {
    const d = new Date(today + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    cursor = d.toISOString().slice(0, 10);
    if (!moods[cursor]) return 0;
  }
  let streak = 0;
  while (moods[cursor]) {
    streak += 1;
    const d = new Date(cursor + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    cursor = d.toISOString().slice(0, 10);
  }
  return streak;
}
check('Mood streak ending 2026-12-20 is 3 (18/19/20)', computeStreak('2026-12-20') === 3, String(computeStreak('2026-12-20')));
check('Mood exists on 2026-12-18 without a note (calendar mood-only day)', Boolean(moods['2026-12-18']) && !byDate.has('2026-12-18'));

// ---------------------------------------------------------------- summary
console.log('');
if (failures.length === 0) {
  console.log('Vault fixture OK: ' + entries.length + ' indexed notes in year/month folders, ' + moodDates.length + ' mood records, ' + imageRefs.length + ' cover links.');
  process.exit(0);
} else {
  console.error('Vault fixture failed: ' + failures.length + ' check(s) failed.');
  process.exit(1);
}
