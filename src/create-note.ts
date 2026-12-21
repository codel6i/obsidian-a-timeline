import { formatDateByPattern, fromIsoDate } from './date-utils';
import { normalizeFolder } from './paths';

const TEMPLATE_TOKEN_RE = /\{\{\s*(date|title)\s*\}\}/g;

/** Expand Obsidian core-template placeholders used in daily note templates. */
export function expandTemplate(template: string, date: string, title: string): string {
  const dateObject = fromIsoDate(date);
  return template.replace(TEMPLATE_TOKEN_RE, (_match, token: string) => {
    if (token === 'title') return title;
    if (token === 'date') return dateObject ? formatDateByPattern(dateObject, 'YYYY-MM-DD') : date;
    return _match;
  });
}

/** Build the vault path of a daily note from folder + date pattern. */
export function buildDailyNotePath(folder: string, dateFormat: string, date: string): string {
  const normalized = normalizeFolder(folder);
  const pattern = dateFormat || 'YYYY-MM-DD';
  const relative = `${formatDateByPattern(fromIsoDate(date), pattern)}.md`;
  return normalized ? `${normalized}/${relative}` : relative;
}

export function buildDefaultDailyNoteContent(date: string, banner?: string | null): string {
  const bannerLine = banner ? `banner: ${JSON.stringify(banner)}\n` : '';
  return `---\ndate: ${date}\n${bannerLine}---\n\n# ${date}\n\n`;
}
