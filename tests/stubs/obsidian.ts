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
export class PluginSettingTab {
  containerEl: HTMLElement;
  constructor(public app?: unknown, public plugin?: unknown) {
    this.containerEl = document.createElement('div');
  }
}

type SettingCallback = (component: any) => void;

export class Setting {
  settingEl: HTMLElement;
  infoEl: HTMLElement;
  nameEl: HTMLElement;
  descEl: HTMLElement;
  controlEl: HTMLElement;

  constructor(containerEl: HTMLElement) {
    this.settingEl = document.createElement('div');
    this.settingEl.className = 'setting-item';
    this.infoEl = document.createElement('div');
    this.nameEl = document.createElement('div');
    this.descEl = document.createElement('div');
    this.controlEl = document.createElement('div');
    this.infoEl.appendChild(this.nameEl);
    this.infoEl.appendChild(this.descEl);
    this.settingEl.appendChild(this.infoEl);
    this.settingEl.appendChild(this.controlEl);
    containerEl.appendChild(this.settingEl);
  }

  setName(name: string): this {
    this.nameEl.textContent = name;
    return this;
  }

  setDesc(desc: string): this {
    this.descEl.textContent = desc;
    return this;
  }

  setHeading(): this {
    this.settingEl.classList.add('setting-item-heading');
    return this;
  }

  setClass(cls: string): this {
    this.settingEl.classList.add(cls);
    return this;
  }

  addDropdown(cb: SettingCallback): this {
    const selectEl = document.createElement('select');
    let change: ((value: string) => void) | undefined;
    const component: any = {
      selectEl,
      addOption(value: string, display: string) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = display;
        selectEl.appendChild(option);
        return component;
      },
      setValue(value: string) {
        selectEl.value = value;
        return component;
      },
      onChange(fn: (value: string) => void) {
        change = fn;
        return component;
      },
    };
    selectEl.addEventListener('change', () => change?.(selectEl.value));
    this.controlEl.appendChild(selectEl);
    cb(component);
    return this;
  }

  addText(cb: SettingCallback): this {
    const inputEl = document.createElement('input');
    inputEl.type = 'text';
    let change: ((value: string) => void) | undefined;
    const component: any = {
      inputEl,
      setPlaceholder(placeholder: string) {
        inputEl.placeholder = placeholder;
        return component;
      },
      setValue(value: string) {
        inputEl.value = value;
        return component;
      },
      getValue() {
        return inputEl.value;
      },
      onChange(fn: (value: string) => void) {
        change = fn;
        return component;
      },
    };
    inputEl.addEventListener('input', () => change?.(inputEl.value));
    this.controlEl.appendChild(inputEl);
    cb(component);
    return this;
  }

  addToggle(cb: SettingCallback): this {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    let change: ((value: boolean) => void) | undefined;
    const component: any = {
      toggleEl: checkbox,
      setValue(value: boolean) {
        checkbox.checked = value;
        return component;
      },
      onChange(fn: (value: boolean) => void) {
        change = fn;
        return component;
      },
    };
    checkbox.addEventListener('change', () => change?.(checkbox.checked));
    this.controlEl.appendChild(checkbox);
    cb(component);
    return this;
  }

  addSlider(cb: SettingCallback): this {
    const input = document.createElement('input');
    input.type = 'range';
    let change: ((value: number) => void) | undefined;
    const component: any = {
      sliderEl: input,
      setLimits(min: number, max: number, step: number) {
        input.min = String(min);
        input.max = String(max);
        input.step = String(step);
        return component;
      },
      setValue(value: number) {
        input.value = String(value);
        return component;
      },
      setDynamicTooltip() {
        return component;
      },
      onChange(fn: (value: number) => void) {
        change = fn;
        return component;
      },
    };
    input.addEventListener('input', () => change?.(Number(input.value)));
    this.controlEl.appendChild(input);
    cb(component);
    return this;
  }

  addButton(cb: SettingCallback): this {
    const buttonEl = document.createElement('button');
    const component: any = {
      buttonEl,
      setButtonText(text: string) {
        buttonEl.textContent = text;
        return component;
      },
      setIcon() {
        return component;
      },
      setWarning() {
        buttonEl.classList.add('mod-warning');
        return component;
      },
      setCta() {
        buttonEl.classList.add('mod-cta');
        return component;
      },
      onClick(fn: () => void) {
        buttonEl.addEventListener('click', fn);
        return component;
      },
    };
    this.controlEl.appendChild(buttonEl);
    cb(component);
    return this;
  }
}
export class WorkspaceLeaf {}
export class TFile {}
export class Notice {
  constructor(public readonly message?: string) {}
}
