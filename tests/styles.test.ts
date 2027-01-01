import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const css = readFileSync(fileURLToPath(new URL('../styles.css', import.meta.url)), 'utf8');

describe('styles.css', () => {
  it('has balanced braces', () => {
    let depth = 0;
    for (const char of css) {
      if (char === '{') depth += 1;
      else if (char === '}') depth -= 1;
      expect(depth).toBeGreaterThanOrEqual(0);
    }
    expect(depth).toBe(0);
  });

  it('resets the fixed Obsidian button height with zero added specificity', () => {
    // Obsidian's global button rule sets height: var(--input-height) + white-space: nowrap.
    // Without this reset the mood trend weekdays and mood option cards get clipped.
    const reset = /:where\(\.a-tl-view, \.a-tl-modal\) button\s*\{([^}]*)\}/.exec(css);
    expect(reset).not.toBeNull();
    expect(reset?.[1]).toContain('height: auto');
    expect(reset?.[1]).toContain('min-height: 0');
    expect(reset?.[1]).toContain('white-space: normal');
    expect(css).not.toContain('.a-tl-view button,\n.a-tl-modal button {');
  });

  it('defines the main UI building blocks used by the views and modals', () => {
    for (const cls of [
      'a-tl-cal-cell',
      'a-tl-cal-mood-dot',
      'a-tl-mood-trend',
      'a-tl-trend-day',
      'a-tl-mood-options',
      'a-tl-mood-option',
      'a-tl-card',
      'a-tl-empty',
      'a-tl-load-more',
      'a-tl-modal-footer',
      'a-tl-tl-actions',
      'a-tl-icon-btn',
      'a-tl-tl-collapsible',
      'a-tl-timeline-rail',
      'a-tl-rail-item',
      'a-tl-rail-node',
      'a-tl-rail-month',
      'a-tl-rail-gap',
      'a-tl-card--rail',
      'a-tl-rail-curve',
      'a-tl-download-anchor',
    ]) {
      expect(css).toContain('.' + cls);
    }
    expect(css).toContain('.a-tl-timeline-view.is-topbar-collapsed .a-tl-tl-collapsible');
    expect(css).toContain('.a-tl-timeline-view.is-topbar-collapsed .a-tl-tl-heading');
    expect(css).toContain('.a-tl-tl-collapsed-hint');
  });

  it('styles the mood board and the active toolbar toggle', () => {
    // the toggle button shows the accent colour on the soft accent background
    const active = /\.a-tl-icon-btn\.is-active\s*\{([^}]*)\}/.exec(css);
    expect(active).not.toBeNull();
    expect(active?.[1]).toContain('background: var(--a-tl-accent-soft)');
    expect(active?.[1]).toContain('color: var(--interactive-accent)');
    // the board is separated from the calendar by a divider
    const board = /\.a-tl-mood-board\s*\{([^}]*)\}/.exec(css);
    expect(board?.[1]).toContain('border-top: 1px solid var(--a-tl-border)');
    for (const cls of [
      'a-tl-board-controls',
      'a-tl-board-metrics',
      'a-tl-board-metric',
      'a-tl-board-share',
      'a-tl-board-share-seg',
      'a-tl-board-row',
      'a-tl-board-track',
      'a-tl-board-fill',
      'a-tl-board-hint',
      'a-tl-board-empty',
      'a-tl-dropdown-option-meta',
    ]) {
      expect(css).toContain('.' + cls);
    }
    // no title row; the collapse control lives in the dropdown row
    expect(css).toContain('.a-tl-board-collapse');
    expect(css).not.toContain('.a-tl-board-heading');
    // folded stats: the dropdown row stays, the body below it is hidden
    expect(css).toContain('.a-tl-mood-board.is-collapsed .a-tl-board-body');
    // the week rows take their height from the value the view measures
    expect(css).toMatch(/\.a-tl-cal-cell\s*\{[^}]*min-height:\s*var\(--a-tl-cal-cell-h, 72px\)/);
    // narrow sidebars keep their compact rows, but never taller than the measured height
    expect(css).toContain('min-height: min(var(--a-tl-cal-cell-h, 72px), 58px)');
    expect(css).toContain('min-height: min(var(--a-tl-cal-cell-h, 72px), 46px)');
    // three metric cards side by side
    expect(css).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))');
    // the empty state is a dashed box
    const empty = /\.a-tl-board-empty\s*\{([^}]*)\}/.exec(css);
    expect(empty?.[1]).toContain('border: 1px dashed var(--a-tl-border)');
    // no hard-coded colours: everything follows the theme / the mood colour settings
    expect(css).not.toMatch(/#(?:7c6aff|eeecff)/i);
  });

  it('keeps responsive and accessibility fallbacks', () => {
    expect(css).toContain('@container');
    expect(css).toContain('prefers-reduced-motion');
    expect(css).toContain(':focus-visible');
  });

  it('overrides Obsidian view-content padding with matching specificity', () => {
    // Only an equally specific rule can override .workspace-leaf-content .view-content.
    // Without it, the sticky timeline topbar sits ~12px below the scrollport: blank gap
    // at top and scrolled cards visible above the topbar.
    expect(css).toContain('.workspace-leaf-content .view-content.a-tl-view');
    const timelineRule = /\.workspace-leaf-content \.view-content\.a-tl-view\.a-tl-timeline-view\s*\{([^}]*)\}/.exec(css);
    expect(timelineRule).not.toBeNull();
    expect(timelineRule?.[1]).toContain('padding-top: 0');
    expect(css).toMatch(/\.a-tl-tl-topbar\s*\{[^}]*position:\s*sticky;[^}]*top:\s*0;/);
  });

  it('aligns the timeline title row with equal-height action buttons', () => {
    const headerRule = /\.a-tl-timeline-header\s*\{([^}]*)\}/.exec(css);
    expect(headerRule?.[1]).toContain('align-items: center');
    const actionsRule = /\.a-tl-tl-actions\s*\{([^}]*)\}/.exec(css);
    expect(actionsRule?.[1]).toContain('align-items: center');
    // timeline header icons reuse the same base icon button as the calendar icons (28px / 16px svg)
    expect(css).toMatch(/\.a-tl-icon-btn\s*\{[^}]*width:\s*28px;[^}]*height:\s*28px/);
    expect(css).not.toContain('.a-tl-tl-actions .a-tl-icon-btn');
    expect(css).toContain('.a-tl-timeline-view.is-topbar-collapsed .a-tl-timeline-summary');
    expect(css).toContain('.a-tl-card--rail .a-tl-card-date');
    // timeline rail is centred with alternating cards
    const railRule = /\.a-tl-timeline-rail\s*\{([^}]*)\}/.exec(css);
    expect(railRule?.[1]).toContain('max-width: 900px');
    expect(css).not.toContain('.a-tl-timeline-rail::before');
    expect(css).toContain('.a-tl-rail-curve path');
    expect(css).toMatch(/\.a-tl-rail-node\s*\{[^}]*transform:\s*translateX\(var\(--a-tl-node-shift/);
    expect(css).toContain('.a-tl-rail-item.is-left .a-tl-rail-content');
    expect(css).toContain('grid-template-columns: minmax(0, 1fr) 80px minmax(0, 1fr)');
    expect(css).toContain('transform: translateX(var(--a-tl-label-shift, 0px))');
    expect(css).toContain('@container (max-width: 560px)');
  });

  it('uses the Obsidian interface font everywhere instead of a hard-coded family', () => {
    const families = [...css.matchAll(/font-family:\s*([^;]+);/g)].map((m) => m[1].trim());
    expect(families.length).toBeGreaterThan(0);
    for (const family of families) expect(['inherit', 'var(--font-interface)']).toContain(family);
    expect(/\.a-tl-view\s*\{[^}]*font-family:\s*var\(--font-interface\)/.test(css)).toBe(true);
    expect(/\.a-tl-modal\s*\{[^}]*font-family:\s*var\(--font-interface\)/.test(css)).toBe(true);
    expect(css).toContain(':where(.a-tl-view, .a-tl-modal) :is(input, select, textarea)');
  });
});
