export const BUILTIN_BANNER_PREFIX = 'a-timeline:';

export interface BuiltinBanner {
  id: string;
  labelKey: string;
  /** Raw SVG markup (kept inside the bundle — never written to the vault). */
  svg: string;
}

const SEA_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f4"/><stop offset="0.52" stop-color="#d9f0fb"/><stop offset="0.53" stop-color="#3f8fbf"/><stop offset="1" stop-color="#0f3d60"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><circle cx="566" cy="128" r="44" fill="#fff3c0"/><path d="M0 258c120-16 200-16 300 0s220 34 320 8 120-22 180-16v150H0z" fill="#1b5f8c" opacity="0.55"/><path d="M0 306c130-20 250 6 380 12s250-16 420-30v112H0z" fill="#0d3a5b" opacity="0.65"/></svg>';

const SUNRISE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset="0.5" stop-color="#ff8f6b"/><stop offset="1" stop-color="#5b3a86"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><circle cx="400" cy="236" r="66" fill="#fff0b3"/><path d="M0 300l150-96 110 72 140-104 150 108 130-64 120 84v100H0z" fill="#3a2358" opacity="0.75"/><path d="M0 340l180-48 160 44 180-36 280 46v54H0z" fill="#261440" opacity="0.85"/></svg>';

const MOUNTAIN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeeff"/><stop offset="1" stop-color="#6ea7d3"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><circle cx="628" cy="94" r="36" fill="#fff8dc"/><path d="M0 400V330l160-180 140 150 130-170 130 150 120-90 120 130v80z" fill="#3f6d96"/><path d="M400 130l36 42-22-4-14 20-16-18-18 6z" fill="#f2fbff" opacity="0.9"/><path d="M160 150l30 34-18-4-12 18-14-16-16 4z" fill="#f2fbff" opacity="0.8"/><path d="M0 400V352l130 24 150-30 160 26 160-30 200 22v36z" fill="#24496b"/></svg>';

const FOREST_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf8e1"/><stop offset="1" stop-color="#a9d9b7"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><circle cx="640" cy="92" r="34" fill="#fffbe0"/><path d="M60 400l80-210 80 210z" fill="#2f6b4f"/><path d="M190 400l92-250 92 250z" fill="#275c45"/><path d="M340 400l86-230 86 230z" fill="#2f6b4f"/><path d="M500 400l96-260 96 260z" fill="#1f4d3a"/><path d="M650 400l70-190 70 190z" fill="#2f6b4f"/><rect y="370" width="800" height="30" fill="#1b3b2d" opacity="0.8"/></svg>';

const STARRY_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1533"/><stop offset="1" stop-color="#2a3c74"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><g fill="#ffffff"><circle cx="90" cy="70" r="2"/><circle cx="210" cy="120" r="1.5"/><circle cx="320" cy="60" r="2.2"/><circle cx="450" cy="130" r="1.4"/><circle cx="540" cy="52" r="1.8"/><circle cx="700" cy="140" r="2"/><circle cx="760" cy="60" r="1.5"/><circle cx="160" cy="210" r="1.2"/><circle cx="610" cy="220" r="1.6"/><circle cx="380" cy="200" r="1.3"/></g><circle cx="620" cy="96" r="40" fill="#f6f1c8"/><path d="M0 400V320c90-28 170-28 260-6s190 40 290 12 160-32 250-18v92z" fill="#101f3d"/></svg>';

const SAKURA_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3ee"/><stop offset="1" stop-color="#ffc2d6"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><path d="M0 90c140 40 240 22 360 92" stroke="#7a4a5a" stroke-width="10" fill="none" stroke-linecap="round"/><g fill="#ff8fb3"><ellipse cx="210" cy="150" rx="18" ry="11" transform="rotate(30 210 150)"/><ellipse cx="330" cy="120" rx="16" ry="10" transform="rotate(-25 330 120)"/><ellipse cx="470" cy="180" rx="20" ry="12" transform="rotate(15 470 180)"/><ellipse cx="580" cy="110" rx="16" ry="10" transform="rotate(-40 580 110)"/><ellipse cx="660" cy="210" rx="18" ry="11" transform="rotate(30 660 210)"/><ellipse cx="120" cy="260" rx="16" ry="10" transform="rotate(-15 120 260)"/></g><path d="M0 400V330c120-20 230 10 350 14s260-14 450-30v86z" fill="#f2a7c0" opacity="0.7"/></svg>';

const CLOUDS_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9ff"/><stop offset="1" stop-color="#eef8ff"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><g fill="#ffffff" opacity="0.92"><circle cx="180" cy="160" r="46"/><circle cx="240" cy="170" r="38"/><circle cx="120" cy="176" r="32"/><circle cx="560" cy="110" r="40"/><circle cx="620" cy="122" r="32"/><circle cx="500" cy="124" r="28"/><circle cx="420" cy="300" r="44"/><circle cx="486" cy="308" r="34"/><circle cx="356" cy="312" r="28"/><rect x="90" y="168" width="190" height="30" rx="15"/><rect x="480" y="118" width="180" height="28" rx="14"/><rect x="336" y="300" width="180" height="30" rx="15"/></g></svg>';

const NIGHT_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1a4a"/><stop offset="1" stop-color="#3a2e6e"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><g fill="#fff" opacity="0.8"><circle cx="120" cy="80" r="2"/><circle cx="260" cy="60" r="1.5"/><circle cx="420" cy="110" r="1.8"/><circle cx="560" cy="50" r="1.4"/><circle cx="720" cy="120" r="1.7"/></g><circle cx="610" cy="98" r="42" fill="#f3ecc0"/><path d="M0 400V330l150-40 130 30 150-50 140 40 130-20 100 30v80z" fill="#191436"/></svg>';

export const BUILTIN_BANNERS: readonly BuiltinBanner[] = [
  { id: 'sea', labelKey: 'banner.builtin.sea', svg: SEA_SVG },
  { id: 'sunrise', labelKey: 'banner.builtin.sunrise', svg: SUNRISE_SVG },
  { id: 'mountain', labelKey: 'banner.builtin.mountain', svg: MOUNTAIN_SVG },
  { id: 'forest', labelKey: 'banner.builtin.forest', svg: FOREST_SVG },
  { id: 'starry', labelKey: 'banner.builtin.starry', svg: STARRY_SVG },
  { id: 'sakura', labelKey: 'banner.builtin.sakura', svg: SAKURA_SVG },
  { id: 'clouds', labelKey: 'banner.builtin.clouds', svg: CLOUDS_SVG },
  { id: 'night', labelKey: 'banner.builtin.night', svg: NIGHT_SVG },
];

const BANNERS_BY_ID = new Map(BUILTIN_BANNERS.map((banner) => [banner.id, banner]));

/** Extract a known built-in banner id from an `a-timeline:<id>` reference. */
export function builtinBannerId(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed.startsWith(BUILTIN_BANNER_PREFIX)) return null;
  const id = trimmed.slice(BUILTIN_BANNER_PREFIX.length).trim();
  return BANNERS_BY_ID.has(id) ? id : null;
}

/** Resolve a built-in banner reference to an inline SVG data URL (null when unknown). */
export function builtinBannerUrl(value: string | null | undefined): string | null {
  const id = builtinBannerId(value);
  if (!id) return null;
  const banner = BANNERS_BY_ID.get(id);
  return banner ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(banner.svg) : null;
}

/** Canonical `a-timeline:<id>` form, or an empty string for unknown refs. */
export function canonicalBannerRef(value: string | null | undefined): string {
  const id = builtinBannerId(value);
  return id ? BUILTIN_BANNER_PREFIX + id : '';
}
