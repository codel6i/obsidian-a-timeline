import { parseYaml } from 'obsidian';

export interface SplitContent {
  frontmatter: string | null;
  body: string;
}

/** Split a leading YAML frontmatter block from the markdown body. */
export function splitFrontmatter(content: string): SplitContent {
  const normalized = content.replace(/^\uFEFF/, '');
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(normalized);
  if (!match) return { frontmatter: null, body: normalized };
  return { frontmatter: match[1], body: normalized.slice(match[0].length) };
}

export function parseFrontmatter(content: string): Record<string, unknown> {
  const { frontmatter } = splitFrontmatter(content);
  if (!frontmatter) return {};
  try {
    const parsed: unknown = parseYaml(frontmatter);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return {};
  } catch {
    return {};
  }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Set (or remove, when value === null) a top-level frontmatter field.
 * The markdown body is left untouched. An empty frontmatter block is dropped entirely.
 */
export function setFrontmatterField(content: string, key: string, value: string | null): string {
  const normalized = content.replace(/^\uFEFF/, '');
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(normalized);
  const line = value === null ? null : `${key}: ${JSON.stringify(value)}`;
  if (!match) {
    return line === null ? normalized : `---\n${line}\n---\n${normalized}`;
  }
  const lines = match[1].split(/\r?\n/);
  const pattern = new RegExp('^' + escapeRegExp(key) + '\\s*:');
  const index = lines.findIndex((entry) => pattern.test(entry));
  if (line === null) {
    if (index >= 0) lines.splice(index, 1);
  } else if (index >= 0) {
    lines[index] = line;
  } else {
    lines.push(line);
  }
  const block = lines.join('\n').replace(/\s+$/, '');
  const rest = normalized.slice(match[0].length);
  return block ? `---\n${block}\n---\n` + rest : rest;
}
