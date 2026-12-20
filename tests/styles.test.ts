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
    ]) {
      expect(css).toContain('.' + cls);
    }
  });

  it('keeps responsive and accessibility fallbacks', () => {
    expect(css).toContain('@container');
    expect(css).toContain('prefers-reduced-motion');
    expect(css).toContain(':focus-visible');
  });
});
