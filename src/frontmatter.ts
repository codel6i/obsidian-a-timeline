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
