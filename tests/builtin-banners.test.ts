import { describe, expect, it } from 'vitest';
import { translate } from '../src/i18n';
import {
  BUILTIN_BANNERS,
  BUILTIN_BANNER_PREFIX,
  builtinBannerId,
  builtinBannerUrl,
  canonicalBannerRef,
  randomBuiltinBanner,
  resolveDefaultBanner,
  RANDOM_BANNER_VALUE,
} from '../src/builtin-banners';

describe('built-in banners', () => {
  it('ships 28 uniquely identified SVG banners with zh/en labels', () => {
    expect(BUILTIN_BANNERS).toHaveLength(28);
    expect(new Set(BUILTIN_BANNERS.map((banner) => banner.id)).size).toBe(28);
    for (const banner of BUILTIN_BANNERS) {
      expect(banner.id).toMatch(/^[a-z]+$/);
      expect(banner.labelKey).toBe('banner.builtin.' + banner.id);
      expect(banner.svg.startsWith('<svg')).toBe(true);
      expect(banner.svg).toContain('viewBox');
      expect(banner.svg.endsWith('</svg>')).toBe(true);
      expect(translate('zh', banner.labelKey)).not.toBe(banner.labelKey);
      expect(translate('en', banner.labelKey)).not.toBe(banner.labelKey);
    }
  });

  it('resolves a-timeline: references to inline SVG data URLs', () => {
    const url = builtinBannerUrl(BUILTIN_BANNER_PREFIX + 'sea');
    expect(url).not.toBeNull();
    expect(url!.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    expect(decodeURIComponent(url!.split(',')[1])).toContain('<svg');
    expect(builtinBannerUrl('a-timeline:does-not-exist')).toBeNull();
    expect(builtinBannerUrl('assets/sea.svg')).toBeNull();
  });

  it('parses ids case-insensitively and canonicalises refs', () => {
    expect(builtinBannerId('  A-TIMELINE:SUNRISE ')).toBe('sunrise');
    expect(builtinBannerId('sea')).toBeNull();
    expect(canonicalBannerRef('a-timeline:Sakura')).toBe('a-timeline:sakura');
    expect(canonicalBannerRef('nope')).toBe('');
  });
});

describe('random built-in banner', () => {
  it('maps the rng to a valid a-timeline ref', () => {
    expect(randomBuiltinBanner(() => 0)).toBe(BUILTIN_BANNER_PREFIX + BUILTIN_BANNERS[0].id);
    expect(randomBuiltinBanner(() => 0.5)).toBe(BUILTIN_BANNER_PREFIX + BUILTIN_BANNERS[14].id);
    expect(randomBuiltinBanner(() => 0.999999)).toBe(BUILTIN_BANNER_PREFIX + BUILTIN_BANNERS[27].id);
    // out-of-range / broken rng still yields a usable banner
    expect(randomBuiltinBanner(() => 1)).toBe(BUILTIN_BANNER_PREFIX + BUILTIN_BANNERS[27].id);
    expect(randomBuiltinBanner(() => -1)).toBe(BUILTIN_BANNER_PREFIX + BUILTIN_BANNERS[0].id);
    expect(builtinBannerId(randomBuiltinBanner())).not.toBeNull();
  });

  it('spreads draws across the library', () => {
    const seen = new Set(Array.from({ length: 56 }, (_, i) => randomBuiltinBanner(() => i / 56)));
    expect(seen.size).toBe(28);
  });

  it('resolves the defaultBanner setting, including the random sentinel', () => {
    expect(resolveDefaultBanner('')).toBe('');
    expect(resolveDefaultBanner(null)).toBe('');
    expect(resolveDefaultBanner(' a-timeline:sea ')).toBe('a-timeline:sea');
    expect(resolveDefaultBanner(RANDOM_BANNER_VALUE, () => 0.5)).toBe(
      BUILTIN_BANNER_PREFIX + BUILTIN_BANNERS[14].id,
    );
    expect(builtinBannerId(resolveDefaultBanner(RANDOM_BANNER_VALUE))).not.toBeNull();
  });
});
