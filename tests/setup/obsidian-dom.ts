/**
 * Small Obsidian DOM helper shim used by tests that render DOM nodes.
 * The production code relies on Obsidian's HTMLElement extensions
 * (createDiv / createEl / addClass / empty ...); jsdom lacks them.
 */
type AnyElement = HTMLElement & Record<string, unknown>;

function applyOptions(element: HTMLElement, options: unknown): void {
  if (typeof options === 'string') {
    element.className = options;
    return;
  }
  const info = (options || {}) as { cls?: string; text?: string; attr?: Record<string, string> };
  if (info.cls) element.className = info.cls;
  if (info.text !== undefined) element.textContent = String(info.text);
  for (const [key, value] of Object.entries(info.attr || {})) {
    if (value !== null && value !== undefined) element.setAttribute(key, String(value));
  }
}

function patchPrototype(proto: any): void {
  if (!proto || proto.__aTimelinePatched) return;
  proto.__aTimelinePatched = true;
  if (!proto.createEl) {
    proto.createEl = function (this: HTMLElement, tag: string, options?: unknown): HTMLElement {
      const el = this.ownerDocument.createElement(tag);
      applyOptions(el, options);
      this.appendChild(el);
      return el;
    };
  }
  if (!proto.createDiv) {
    proto.createDiv = function (this: HTMLElement, options?: unknown): HTMLElement {
      return (this as unknown as { createEl: (tag: string, options?: unknown) => HTMLElement }).createEl('div', options);
    };
  }
  if (!proto.createSpan) {
    proto.createSpan = function (this: HTMLElement, options?: unknown): HTMLElement {
      return (this as unknown as { createEl: (tag: string, options?: unknown) => HTMLElement }).createEl('span', options);
    };
  }
  if (!proto.empty) {
    proto.empty = function (this: HTMLElement): void {
      this.textContent = '';
    };
  }
  if (!proto.setCssProps) {
    proto.setCssProps = function (this: HTMLElement, props: Record<string, string>): void {
      for (const [key, value] of Object.entries(props)) this.style.setProperty(key, value);
    };
  }
  if (!proto.setCssStyles) {
    proto.setCssStyles = function (this: HTMLElement, styles: Partial<CSSStyleDeclaration>): void {
      Object.assign(this.style, styles);
    };
  }
  if (!proto.addClass) {
    proto.addClass = function (this: HTMLElement, ...classes: string[]): void {
      this.classList.add(...classes);
    };
  }
  if (!proto.removeClass) {
    proto.removeClass = function (this: HTMLElement, ...classes: string[]): void {
      this.classList.remove(...classes);
    };
  }
}

if (typeof globalThis.HTMLElement !== 'undefined') {
  patchPrototype(globalThis.HTMLElement.prototype);
}

// Obsidian also exposes createEl / createDiv / createSpan as globals.
const globalScope = globalThis as unknown as Record<string, unknown>;
if (typeof globalScope.createEl !== 'function' && typeof globalThis.document !== 'undefined') {
  globalScope.createEl = (tag: string, options?: unknown): HTMLElement => {
    const el = globalThis.document.createElement(tag);
    applyOptions(el, options);
    return el;
  };
  globalScope.createDiv = (options?: unknown): HTMLElement => {
    const el = globalThis.document.createElement('div');
    applyOptions(el, options);
    return el;
  };
  globalScope.createSpan = (options?: unknown): HTMLElement => {
    const el = globalThis.document.createElement('span');
    applyOptions(el, options);
    return el;
  };
}
if (typeof globalThis.Node !== 'undefined') {
  patchPrototype(globalThis.Node.prototype);
}
