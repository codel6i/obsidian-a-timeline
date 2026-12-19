/**
 * Minimal runtime stand-in for the 'obsidian' package (which ships types only).
 * Vitest aliases 'obsidian' to this file. Tests never touch the Obsidian host.
 */
import { parse } from 'yaml';

export function parseYaml(yaml: string): unknown {
  return parse(yaml);
}

export function normalizePath(path: string): string {
  return path.replace(/\\/g, '/').replace(/\/{2,}/g, '/').replace(/^\/+|\/+$/g, '');
}

export function setIcon(): void {
  /* no-op in tests */
}

export function createDiv(options?: unknown): HTMLDivElement {
  const el = document.createElement('div');
  if (typeof options === 'string') el.className = options;
  else if (options && typeof options === 'object') {
    const info = options as { cls?: string; text?: string };
    if (info.cls) el.className = info.cls;
    if (info.text !== undefined) el.textContent = String(info.text);
  }
  return el;
}

export class Plugin {}
export class ItemView {
  contentEl: HTMLElement;
  constructor(public leaf?: unknown) {
    this.contentEl = document.createElement('div');
  }
}
export class Modal {
  contentEl: HTMLElement;
  constructor(public app?: unknown) {
    this.contentEl = document.createElement('div');
  }
  open(): void {
    this.onOpen();
  }
  close(): void {
    this.onClose();
  }
  onOpen(): void {}
  onClose(): void {}
}
export class PluginSettingTab {}
export class Setting {}
export class WorkspaceLeaf {}
export class TFile {}
export class Notice {
  constructor(public readonly message?: string) {}
}
