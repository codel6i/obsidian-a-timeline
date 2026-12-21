// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { BUILTIN_BANNERS } from '../src/builtin-banners';

describe('built-in banner SVGs', () => {
  it('parses as well-formed SVG documents', () => {
    expect(BUILTIN_BANNERS.length).toBeGreaterThan(0);
    for (const banner of BUILTIN_BANNERS) {
      const doc = new DOMParser().parseFromString(banner.svg, 'image/svg+xml');
      expect(doc.querySelector('parsererror'), banner.id).toBeNull();
      expect(doc.documentElement.tagName).toBe('svg');
      expect(doc.documentElement.getAttribute('viewBox')).toBe('0 0 800 400');
    }
  });
});
