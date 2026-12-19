/** Normalise a vault folder: forward slashes, no leading/trailing slash. */
export function normalizeFolder(folder: string): string {
  return (folder || '')
    .trim()
    .replace(/\\/g, '/')
    .replace(/\/{2,}/g, '/')
    .replace(/^\/+|\/+$/g, '');
}

export function normalizeVaultPath(path: string): string {
  return (path || '')
    .trim()
    .replace(/\\/g, '/')
    .replace(/\/{2,}/g, '/')
    .replace(/^\/+/, '');
}

export function isPathInFolder(path: string, folder: string): boolean {
  const normalized = normalizeFolder(folder);
  if (!normalized) return true;
  return path === normalized || path.startsWith(`${normalized}/`);
}

export function basenameOf(path: string): string {
  const index = path.lastIndexOf('/');
  return index < 0 ? path : path.slice(index + 1);
}

export function stripExtension(name: string): string {
  const index = name.lastIndexOf('.');
  return index <= 0 ? name : name.slice(0, index);
}

export function parentFolder(path: string): string {
  const index = path.lastIndexOf('/');
  return index < 0 ? '' : path.slice(0, index);
}

/** Path relative to a folder (returns the input path when it is outside). */
export function relativeToFolder(path: string, folder: string): string {
  const normalized = normalizeFolder(folder);
  if (!normalized) return path;
  if (path === normalized) return '';
  if (path.startsWith(normalized + '/')) return path.slice(normalized.length + 1);
  return path;
}
