/** Trigger a browser download of a text payload (Obsidian desktop / mobile). */
export function downloadText(filename: string, text: string, mime: string): void {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = createEl('a', { cls: 'a-tl-download-anchor' });
  anchor.href = url;
  anchor.download = filename;
  anchor.ownerDocument.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
