/** Minimal structural view of a workspace leaf used to find an open note. */
export interface LeafWithView {
  view?: unknown;
}

/**
 * Find a leaf that is already showing the given file path.
 * Returns null when the file is not open anywhere.
 */
export function findLeafForFile<T extends LeafWithView>(leaves: readonly T[], path: string): T | null {
  for (const leaf of leaves) {
    const view = leaf.view as { file?: { path?: string } | null } | undefined;
    if (view && view.file && view.file.path === path) return leaf;
  }
  return null;
}
