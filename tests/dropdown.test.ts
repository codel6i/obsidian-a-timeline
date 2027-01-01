// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Dropdown } from '../src/dropdown';

const options = [
  { value: 'any', label: '全部封面', icon: 'layers' },
  { value: 'with', label: '有封面', icon: 'image' },
  { value: 'without', label: '无封面', icon: 'image-off' },
];

function host(): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  return el;
}

function rows(): HTMLElement[] {
  const menus = [...document.body.querySelectorAll('.a-tl-dropdown-menu')];
  const menu = menus[menus.length - 1];
  return menu ? ([...menu.querySelectorAll('.a-tl-dropdown-option')] as HTMLElement[]) : [];
}

describe('Dropdown', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows the selected label on the trigger and opens a menu with a check on the active row', () => {
    const parent = host();
    new Dropdown(parent, { options, value: 'with' });
    const trigger = parent.querySelector('.a-tl-dropdown-trigger') as HTMLElement;
    expect(trigger.querySelector('.a-tl-dropdown-label')?.textContent).toBe('有封面');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.body.querySelector('.a-tl-dropdown-menu')).toBeNull();

    trigger.click();
    expect(document.body.querySelector('.a-tl-dropdown-menu')).not.toBeNull();
    expect(rows().map((row) => row.getAttribute('data-value'))).toEqual(['any', 'with', 'without']);
    expect(rows()[1].classList.contains('is-selected')).toBe(true);
    expect(rows()[0].classList.contains('is-selected')).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('reports the picked value and closes the menu', () => {
    const parent = host();
    const onChange = vi.fn();
    const dropdown = new Dropdown(parent, { options, value: 'any', onChange });
    (parent.querySelector('.a-tl-dropdown-trigger') as HTMLElement).click();
    rows()[2].click();
    expect(onChange).toHaveBeenCalledWith('without');
    expect(dropdown.getValue()).toBe('without');
    expect(parent.querySelector('.a-tl-dropdown-label')?.textContent).toBe('无封面');
    expect(document.body.querySelector('.a-tl-dropdown-menu')).toBeNull();
  });

  it('sizes the menu to the trigger width and keeps long labels reachable', () => {
    const parent = host();
    new Dropdown(parent, { options: [{ value: 'x', label: '一个非常非常长的选项文字', icon: 'tag' }] });
    const trigger = parent.querySelector('.a-tl-dropdown-trigger') as HTMLElement;
    trigger.getBoundingClientRect = () =>
      ({ left: 40, top: 20, right: 160, bottom: 52, width: 120, height: 32, x: 40, y: 20, toJSON: () => ({}) }) as DOMRect;
    trigger.click();
    const menu = document.body.querySelector('.a-tl-dropdown-menu') as HTMLElement;
    expect(menu.style.width).toBe('120px');
    expect(menu.style.left).toBe('40px');
    expect(menu.style.minWidth).toBe('');
    expect(rows()[0].title).toBe('一个非常非常长的选项文字');
  });

  it('keeps a hidden copy of every row so the control is as wide as the widest one', () => {
    const parent = host();
    const dropdown = new Dropdown(parent, { options, value: 'with' });
    const sizer = parent.querySelector('.a-tl-dropdown-sizer') as HTMLElement;
    expect(sizer).not.toBeNull();
    expect(sizer.getAttribute('aria-hidden')).toBe('true');
    expect(sizer.querySelectorAll('.a-tl-dropdown-option')).toHaveLength(3);
    expect([...sizer.querySelectorAll('.a-tl-dropdown-option-label')].map((el) => el.textContent)).toEqual([
      '全部封面',
      '有封面',
      '无封面',
    ]);
    dropdown.setOptions([{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]);
    expect(sizer.querySelectorAll('.a-tl-dropdown-option')).toHaveLength(2);
    // width comes from CSS (max-content), not from an inline measurement
    expect((parent.querySelector('.a-tl-dropdown') as HTMLElement).style.width).toBe('');
  });
  it('closes on an outside pointerdown and on Escape', () => {
    const parent = host();
    new Dropdown(parent, { options });
    const trigger = parent.querySelector('.a-tl-dropdown-trigger') as HTMLElement;
    trigger.click();
    expect(document.body.querySelector('.a-tl-dropdown-menu')).not.toBeNull();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(document.body.querySelector('.a-tl-dropdown-menu')).toBeNull();
    trigger.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.body.querySelector('.a-tl-dropdown-menu')).toBeNull();
  });

  it('replaces the option list and falls back to the first entry for an unknown value', () => {
    const parent = host();
    const dropdown = new Dropdown(parent, { options, value: 'with' });
    dropdown.setOptions(
      [
        { value: '', label: '全部标签', icon: 'tags' },
        { value: 'life', label: '#life', icon: 'tag' },
      ],
      'nope',
    );
    expect(dropdown.getValue()).toBe('');
    expect(parent.querySelector('.a-tl-dropdown-label')?.textContent).toBe('全部标签');
    expect(dropdown.getOptions()).toHaveLength(2);
  });
});
