import { setIcon } from 'obsidian';

/** Upper bound so one very long label cannot stretch the control across the pane. */
const MAX_WIDTH = 320;

export interface DropdownOption {
  value: string;
  label: string;
  /** Lucide icon id shown in front of the label (trigger and menu row). */
  icon?: string;
  /** Extra text shown at the right edge of the menu row (e.g. a day count). */
  meta?: string;
}

export interface DropdownConfig {
  options: DropdownOption[];
  value?: string;
  ariaLabel?: string;
  cls?: string;
  /**
   * Control width as a fraction of its natural (widest-row) width, e.g. `1 / 3`.
   * Omit to keep the natural width. The menu always matches the trigger.
   */
  widthRatio?: number;
  onChange?: (value: string) => void;
}

/**
 * Custom dropdown used everywhere in the plugin instead of a native <select>:
 * a pill trigger (icon + label + chevron) that opens a floating menu whose rows show
 * an icon, the label and a check mark on the active entry.
 *
 * The menu lives in the owner document's <body> with fixed positioning, so it is never
 * clipped by the sticky timeline topbar or the settings pane.
 */
export class Dropdown {
  readonly el: HTMLElement;
  private readonly trigger: HTMLButtonElement;
  private readonly labelEl: HTMLElement;
  private readonly chevronEl: HTMLElement;
  private readonly menu: HTMLElement;
  private readonly sizer: HTMLElement;
  private options: DropdownOption[] = [];
  private value = '';
  private isOpen = false;
  private teardown: Array<() => void> = [];
  private readonly onChange?: (value: string) => void;
  private readonly widthRatio?: number;

  constructor(parent: HTMLElement, config: DropdownConfig) {
    this.onChange = config.onChange;
    this.widthRatio = config.widthRatio;
    this.el = parent.createDiv({ cls: 'a-tl-dropdown' + (config.cls ? ' ' + config.cls : '') });
    this.trigger = this.el.createEl('button', {
      cls: 'a-tl-dropdown-trigger',
      attr: { type: 'button', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' },
    }) as HTMLButtonElement;
    if (config.ariaLabel) this.trigger.setAttribute('aria-label', config.ariaLabel);
    this.labelEl = this.trigger.createSpan({ cls: 'a-tl-dropdown-label' });
    this.chevronEl = this.trigger.createSpan({ cls: 'a-tl-dropdown-chevron' });
    this.menu = this.trigger.ownerDocument.createElement('div');
    this.menu.className = 'a-tl-dropdown-menu';
    this.menu.setAttribute('role', 'listbox');
    // Hidden copy of every option row: its intrinsic width sizes the whole control,
    // so the trigger and the menu it opens are exactly as wide as the widest row.
    this.sizer = this.el.createDiv({ cls: 'a-tl-dropdown-sizer' });
    this.sizer.setAttribute('aria-hidden', 'true');
    this.trigger.addEventListener('click', () => (this.isOpen ? this.close() : this.open()));
    this.setOptions(config.options, config.value);
  }

  getValue(): string {
    return this.value;
  }

  getOptions(): DropdownOption[] {
    return [...this.options];
  }

  /** Replace the option list; keeps the current value when it still exists. */
  setOptions(options: DropdownOption[], value?: string): void {
    this.options = [...options];
    const wanted = value ?? this.value;
    const match = this.options.find((option) => option.value === wanted) ?? this.options[0];
    this.value = match ? match.value : '';
    this.renderTrigger();
    this.renderSizer();
    this.applyWidth();
    if (this.isOpen) this.renderMenu();
  }

  /** Select a value (unknown values fall back to the first option). */
  setValue(value: string, notify = false): void {
    const match = this.options.find((option) => option.value === value) ?? this.options[0];
    if (!match) return;
    const changed = match.value !== this.value;
    this.value = match.value;
    this.renderTrigger();
    if (this.isOpen) this.renderMenu();
    if (notify && changed) this.onChange?.(this.value);
  }

  open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    this.renderMenu();
    const doc = this.trigger.ownerDocument;
    doc.body.appendChild(this.menu);
    this.trigger.classList.add('is-open');
    this.trigger.setAttribute('aria-expanded', 'true');
    setIcon(this.chevronEl, 'chevron-up');
    this.applyWidth();
    this.position();
    if (this.widthRatio === undefined) this.fitToMenu();
    const win = doc.defaultView;
    const onPointerDown = (event: Event): void => {
      const target = event.target as Node | null;
      if (target && (this.menu.contains(target) || this.trigger.contains(target))) return;
      this.close();
    };
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      this.close();
      this.trigger.focus();
    };
    const onReflow = (): void => this.position();
    doc.addEventListener('pointerdown', onPointerDown, true);
    doc.addEventListener('keydown', onKeyDown, true);
    win?.addEventListener('scroll', onReflow, true);
    win?.addEventListener('resize', onReflow);
    this.teardown = [
      () => doc.removeEventListener('pointerdown', onPointerDown, true),
      () => doc.removeEventListener('keydown', onKeyDown, true),
      () => win?.removeEventListener('scroll', onReflow, true),
      () => win?.removeEventListener('resize', onReflow),
    ];
  }

  close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    for (const off of this.teardown) off();
    this.teardown = [];
    this.menu.remove();
    if (this.widthRatio === undefined) this.el.style.width = '';
    else this.applyWidth();
    this.trigger.classList.remove('is-open');
    this.trigger.setAttribute('aria-expanded', 'false');
    setIcon(this.chevronEl, 'chevron-down');
  }

  /** Remove the trigger and any floating menu (call from the owning view's onClose). */
  destroy(): void {
    this.close();
    this.el.remove();
  }

  /**
   * Pin the control to `widthRatio` × its natural width. Measured from the unconstrained
   * layout first, so the ratio holds whatever the font / zoom / option labels are.
   */
  private applyWidth(retries = 10): void {
    if (this.widthRatio === undefined) return;
    this.el.style.width = '';
    const natural = this.el.getBoundingClientRect().width;
    if (!(natural > 0)) {
      // the pane can be built while hidden (zero layout) — try again once it is shown
      if (retries > 0) {
        const win = this.trigger.ownerDocument.defaultView;
        win?.requestAnimationFrame(() => this.applyWidth(retries - 1));
      }
      return;
    }
    const width = Math.max(48, Math.round(natural * this.widthRatio));
    this.el.style.width = `${width}px`;
  }

  private renderSizer(): void {
    this.sizer.empty();
    for (const option of this.options) {
      const row = this.sizer.createDiv({ cls: 'a-tl-dropdown-option' });
      const icon = row.createSpan({ cls: 'a-tl-dropdown-option-icon' });
      if (option.icon) setIcon(icon, option.icon);
      row.createSpan({ cls: 'a-tl-dropdown-option-label', text: option.label });
      // always measured with the count, so the control keeps the same width whichever row is selected
      if (option.meta) row.createSpan({ cls: 'a-tl-dropdown-option-meta', text: option.meta });
      setIcon(row.createSpan({ cls: 'a-tl-dropdown-option-check' }), 'check');
    }
  }
  private renderTrigger(): void {
    const option = this.options.find((item) => item.value === this.value);
    this.labelEl.textContent = option?.label ?? '';
    this.trigger.title = option?.label ?? '';
    setIcon(this.chevronEl, this.isOpen ? 'chevron-up' : 'chevron-down');
  }

  private renderMenu(): void {
    this.menu.empty();
    for (const option of this.options) {
      const selected = option.value === this.value;
      const row = this.menu.createEl('button', {
        cls: 'a-tl-dropdown-option' + (selected ? ' is-selected' : ''),
        attr: {
          type: 'button',
          role: 'option',
          'data-value': option.value,
          'aria-selected': selected ? 'true' : 'false',
        },
      });
      const icon = row.createSpan({ cls: 'a-tl-dropdown-option-icon' });
      if (option.icon) setIcon(icon, option.icon);
      row.createSpan({ cls: 'a-tl-dropdown-option-label', text: option.label });
      // the selected row shows its check mark instead of the day count
      if (option.meta && !selected) row.createSpan({ cls: 'a-tl-dropdown-option-meta', text: option.meta });
      const check = row.createSpan({ cls: 'a-tl-dropdown-option-check' });
      setIcon(check, 'check');
      // a narrow trigger can clip long labels — keep the full text reachable on hover
      row.title = option.label;
      row.addEventListener('click', () => {
        this.setValue(option.value, true);
        this.close();
      });
    }
  }

  /**
   * A scrollbar inside the menu makes the rows narrower than the trigger; widen the
   * control (and with it the menu) just enough that no row has to be truncated.
   */
  private fitToMenu(): void {
    const overflow = this.menu.scrollWidth - this.menu.clientWidth;
    if (overflow <= 0) return;
    const current = this.el.getBoundingClientRect().width;
    this.el.style.width = `${Math.min(MAX_WIDTH, Math.ceil(current + overflow))}px`;
    this.position();
  }

  /** Width the menu needs so that no row is truncated (0 when it cannot be measured). */
  private naturalWidth(): number {
    const rows = [...this.sizer.querySelectorAll('.a-tl-dropdown-option')] as HTMLElement[];
    const widest = Math.max(0, ...rows.map((row) => row.offsetWidth));
    // + the floating panel's own padding and border
    return widest > 0 ? widest + 10 : 0;
  }

  private position(): void {
    const rect = this.trigger.getBoundingClientRect();
    const win = this.trigger.ownerDocument.defaultView;
    const viewport = win?.innerHeight ?? 800;
    const height = this.menu.offsetHeight;
    const below = viewport - rect.bottom;
    const above = rect.top > height + 8 && below < height + 8;
    const natural = this.widthRatio === undefined ? 0 : this.naturalWidth();
    const width = Math.max(rect.width, natural);
    // keep the whole menu inside the window: align to the trigger when it fits,
    // otherwise clamp to the viewport so no option is cut off by the window edge
    const viewportWidth = win?.innerWidth ?? 0;
    const margin = 8;
    let left = rect.left;
    if (viewportWidth > 0 && left + width > viewportWidth - margin) {
      left = Math.max(margin, viewportWidth - margin - width);
    }
    this.menu.style.left = `${Math.round(left)}px`;
    this.menu.style.width = `${Math.round(width)}px`;
    this.menu.style.top = above
      ? `${Math.round(rect.top - height - 4)}px`
      : `${Math.round(rect.bottom + 4)}px`;
  }
}
