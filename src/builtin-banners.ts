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


/** Wrap inner SVG markup in the shared 2:1 banner viewBox. */
const svg = (inner: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400">${inner}</svg>`;

const AURORA_SVG = svg(
  '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071a33"/><stop offset="1" stop-color="#10365b"/></linearGradient><linearGradient id="au" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6ef0c2" stop-opacity="0"/><stop offset="0.5" stop-color="#6ef0c2" stop-opacity="0.65"/><stop offset="1" stop-color="#7d9cff" stop-opacity="0"/></linearGradient></defs><rect width="800" height="400" fill="url(#bg)"/><path d="M-40 250C120 110 260 290 420 170S700 80 860 190V0H-40Z" fill="url(#au)" opacity="0.7"/><path d="M-40 210C140 300 300 120 470 235S720 185 860 255V0H-40Z" fill="#7d9cff" opacity="0.28"/><g fill="#fff"><circle cx="110" cy="70" r="1.6"/><circle cx="260" cy="46" r="1.2"/><circle cx="420" cy="80" r="1.5"/><circle cx="600" cy="50" r="1.3"/><circle cx="720" cy="96" r="1.7"/><circle cx="500" cy="30" r="1"/></g><path d="M0 400V332l180-42 160 32 180-44 280 40V400Z" fill="#061a2b"/>',
);

const DUSK_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#31215e"/><stop offset="0.45" stop-color="#b34d7a"/><stop offset="0.75" stop-color="#ff9663"/><stop offset="1" stop-color="#ffd48a"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="400" cy="288" r="58" fill="#fff1bd" opacity="0.95"/><path d="M0 400V320l170-52 150 30 170-40 160 34 150-24v132Z" fill="#2a1c46" opacity="0.86"/><path d="M0 400V356l220-22 210 16 210-22 160 20v52Z" fill="#1b1230" opacity="0.9"/>',
);

const DESERT_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6b0"/><stop offset="1" stop-color="#ffb066"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="560" cy="140" r="56" fill="#fff6d6" opacity="0.9"/><path d="M0 296c120-54 220-66 330-34s240 52 470-10v148H0Z" fill="#e79a55"/><path d="M0 340c130-40 250-30 380-6s260 24 420-18v84H0Z" fill="#c6743a"/>',
);

const MEADOW_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9ff"/><stop offset="1" stop-color="#f1fbff"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="640" cy="92" r="36" fill="#fffbe2"/><path d="M0 400V280c150-40 270-10 400-24s260-20 400-8v152Z" fill="#8fd18e"/><path d="M0 400V322c140-24 260 6 390 0s270-22 410-14v92Z" fill="#5fae72"/><g fill="#fff" opacity="0.85"><circle cx="160" cy="330" r="4"/><circle cx="230" cy="352" r="3"/><circle cx="520" cy="340" r="3.5"/><circle cx="610" cy="360" r="3"/></g>',
);

const WAVES_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6f0ff"/><stop offset="0.45" stop-color="#7cc5e8"/><stop offset="1" stop-color="#0f4c75"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="5"><path d="M0 230c90-30 170 20 260-4s180-42 270-16 180 44 270 18"/><path d="M0 280c90-30 170 20 260-4s180-42 270-16 180 44 270 18"/><path d="M0 330c90-30 170 20 260-4s180-42 270-16 180 44 270 18"/></g>',
);

const AUTUMN_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe1b8"/><stop offset="0.5" stop-color="#f6a44b"/><stop offset="1" stop-color="#b7481f"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 60c120 40 200 60 320 130" stroke="#7d3a1c" stroke-width="12" fill="none" stroke-linecap="round"/><g fill="#c55a22" opacity="0.9"><ellipse cx="150" cy="130" rx="26" ry="14" transform="rotate(25 150 130)"/><ellipse cx="330" cy="160" rx="30" ry="15" transform="rotate(-20 330 160)"/><ellipse cx="470" cy="120" rx="24" ry="13" transform="rotate(35 470 120)"/></g><g fill="#e8893a"><ellipse cx="220" cy="230" rx="20" ry="11" transform="rotate(-35 220 230)"/><ellipse cx="560" cy="190" rx="26" ry="13" transform="rotate(18 560 190)"/><ellipse cx="660" cy="88" rx="20" ry="11" transform="rotate(-25 660 88)"/></g><path d="M0 400V352c130-26 250 10 380 8s260-24 420-6v46Z" fill="#8f3416" opacity="0.7"/>',
);

const WINTER_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcecff"/><stop offset="1" stop-color="#f7fbff"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 400V300l150-120 130 90 120-130 140 120 130-70 130 100v110Z" fill="#c3d9ee"/><path d="M0 400V344c140-34 260 6 400 2s260-24 400-10v64Z" fill="#fff"/><g fill="#fff" opacity="0.9"><circle cx="90" cy="80" r="3"/><circle cx="220" cy="50" r="2"/><circle cx="380" cy="96" r="2.6"/><circle cx="540" cy="60" r="2.2"/><circle cx="700" cy="120" r="3"/><circle cx="640" cy="40" r="1.8"/></g>',
);

const RAIN_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101f3a"/><stop offset="1" stop-color="#2b4a72"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="600" cy="120" r="60" fill="#e8f1ff" opacity="0.14"/><g stroke="#bcd8f5" stroke-opacity="0.35" stroke-width="2"><path d="M60 40l-18 70"/><path d="M140 90l-18 70"/><path d="M220 30l-18 70"/><path d="M300 110l-18 70"/><path d="M380 50l-18 70"/><path d="M460 120l-18 70"/><path d="M540 40l-18 70"/><path d="M620 100l-18 70"/><path d="M700 60l-18 70"/><path d="M760 140l-18 70"/></g><path d="M0 400V330c140-20 260 16 400 8s260-24 400-10v72Z" fill="#0a1730"/>',
);

const NEBULA_SVG = svg(
  '<defs><radialGradient id="g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff8ad4" stop-opacity="0.75"/><stop offset="0.55" stop-color="#7b5cff" stop-opacity="0.35"/><stop offset="1" stop-color="#7b5cff" stop-opacity="0"/></radialGradient></defs><rect width="800" height="400" fill="#140a2e"/><ellipse cx="400" cy="200" rx="380" ry="220" fill="url(#g)"/><g fill="#fff"><circle cx="120" cy="70" r="1.6"/><circle cx="250" cy="130" r="1.2"/><circle cx="330" cy="60" r="1.8"/><circle cx="520" cy="90" r="1.3"/><circle cx="610" cy="170" r="1.7"/><circle cx="700" cy="80" r="1.2"/><circle cx="470" cy="280" r="1.1"/><circle cx="160" cy="300" r="1.4"/></g>',
);

const PEACH_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe6dc"/><stop offset="0.5" stop-color="#ffd0bd"/><stop offset="1" stop-color="#ffb7a6"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="180" cy="120" r="120" fill="#ff9c8a" opacity="0.25"/><circle cx="620" cy="300" r="150" fill="#ffc2ae" opacity="0.4"/><circle cx="500" cy="90" r="60" fill="#fff3ea" opacity="0.6"/>',
);

const LAVENDER_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe1ff"/><stop offset="0.55" stop-color="#d9bdf7"/><stop offset="1" stop-color="#8e6cc9"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g stroke="#7a5ab0" stroke-opacity="0.5" stroke-width="3" fill="none"><path d="M0 300L800 250"/><path d="M0 330L800 280"/><path d="M0 360L800 310"/></g><g fill="#a37ddb" opacity="0.9"><circle cx="80" cy="296" r="6"/><circle cx="180" cy="286" r="6"/><circle cx="280" cy="276" r="6"/><circle cx="380" cy="266" r="6"/><circle cx="480" cy="256" r="6"/><circle cx="580" cy="246" r="6"/><circle cx="680" cy="236" r="6"/></g>',
);

const CANYON_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdcb4"/><stop offset="0.5" stop-color="#f09a5a"/><stop offset="1" stop-color="#a33f22"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 400V250l120-40 90 50 110-80 120 60 100-30 140 60 120-20v150Z" fill="#d0703e"/><path d="M0 400V300l150-30 140 40 130-40 160 30 220-20v120Z" fill="#a8431f"/>',
);

const GLACIER_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff5ff"/><stop offset="0.6" stop-color="#a8dcf3"/><stop offset="1" stop-color="#4f9ec4"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><polygon points="0,400 0,300 170,140 330,300 420,220 520,330 620,200 800,330 800,400" fill="#f3fbff" opacity="0.85"/><polygon points="170,140 210,190 130,190" fill="#fff"/><polygon points="620,200 660,250 580,250" fill="#fff"/><path d="M0 400V350l200 10 200-20 200 14 200-16v62Z" fill="#2f7ea4" opacity="0.6"/>',
);

const MIST_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eef4"/><stop offset="1" stop-color="#b9cbd8"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g fill="#8aa3b4" opacity="0.55"><polygon points="120,400 150,220 180,400"/><polygon points="170,400 205,260 240,400"/><polygon points="560,400 590,230 620,400"/><polygon points="610,400 645,270 680,400"/></g><g fill="#fff" opacity="0.55"><rect x="0" y="250" width="800" height="40"/><rect x="0" y="310" width="800" height="30"/></g>',
);

const CANDY_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe1ec"/><stop offset="0.35" stop-color="#fff3c4"/><stop offset="0.7" stop-color="#c8f4e4"/><stop offset="1" stop-color="#cfe2ff"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="200" cy="120" r="70" fill="#ffb3c7" opacity="0.6"/><circle cx="610" cy="250" r="90" fill="#a9d8ff" opacity="0.55"/><circle cx="430" cy="60" r="40" fill="#fff" opacity="0.6"/>',
);

const INK_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf5e8"/><stop offset="1" stop-color="#efe7d2"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 400V300l140-90 100 60 110-100 120 90 120-60 110 80 100-50v170Z" fill="#3a3a3a" opacity="0.75"/><path d="M0 400V340c160-20 300 10 460 2s250-18 340-6v64Z" fill="#1d1d1d" opacity="0.65"/><circle cx="700" cy="90" r="26" fill="#c0392b" opacity="0.85"/>',
);

const BAMBOO_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0fbf0"/><stop offset="1" stop-color="#cfe8cf"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g fill="#4c8f5a" opacity="0.8"><rect x="140" y="0" width="26" height="400" rx="8"/><rect x="320" y="0" width="18" height="400" rx="6"/><rect x="520" y="0" width="30" height="400" rx="9"/><rect x="660" y="0" width="16" height="400" rx="6"/></g><g stroke="#2f6b3e" stroke-width="3" opacity="0.8"><path d="M140 120h26"/><path d="M140 260h26"/><path d="M520 90h30"/><path d="M520 230h30"/><path d="M320 160h18"/><path d="M660 200h16"/></g><g fill="#6cae77"><ellipse cx="220" cy="120" rx="34" ry="9" transform="rotate(-18 220 120)"/><ellipse cx="460" cy="200" rx="30" ry="8" transform="rotate(16 460 200)"/><ellipse cx="600" cy="120" rx="28" ry="8" transform="rotate(-14 600 120)"/></g>',
);

const COSMOS_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a0a2e"/><stop offset="1" stop-color="#2a1c58"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="560" cy="190" r="86" fill="#ffb86b" opacity="0.85"/><ellipse cx="560" cy="190" rx="150" ry="34" fill="none" stroke="#ffd9a8" stroke-width="6" opacity="0.6"/><g fill="#fff"><circle cx="120" cy="60" r="1.8"/><circle cx="220" cy="140" r="1.2"/><circle cx="330" cy="70" r="1.5"/><circle cx="430" cy="300" r="1.3"/><circle cx="690" cy="90" r="1.6"/></g>',
);

const RAINBOW_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf6ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g fill="none" stroke-width="14" opacity="0.75"><path d="M120 400a280 280 0 0 1 560 0" stroke="#ff8a8a"/><path d="M148 400a252 252 0 0 1 504 0" stroke="#ffc47e"/><path d="M176 400a224 224 0 0 1 448 0" stroke="#ffe98a"/><path d="M204 400a196 196 0 0 1 392 0" stroke="#9ee6a8"/><path d="M232 400a168 168 0 0 1 336 0" stroke="#8fc9ff"/><path d="M260 400a140 140 0 0 1 280 0" stroke="#b39aff"/></g>',
);

const CORAL_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff8f2"/><stop offset="1" stop-color="#8fe0d6"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 400V300c120-40 220 20 330 0s230-60 470-20v120Z" fill="#4fc3b8" opacity="0.55"/><g fill="#ff8f9c" opacity="0.85"><circle cx="180" cy="250" r="26"/><circle cx="240" cy="290" r="18"/><circle cx="560" cy="230" r="30"/><circle cx="630" cy="270" r="20"/></g><g fill="#ffc2c9"><circle cx="330" cy="300" r="14"/><circle cx="470" cy="320" r="16"/></g>',
);

export const BUILTIN_BANNERS: readonly BuiltinBanner[] = [
  { id: 'sea', labelKey: 'banner.builtin.sea', svg: SEA_SVG },
  { id: 'sunrise', labelKey: 'banner.builtin.sunrise', svg: SUNRISE_SVG },
  { id: 'mountain', labelKey: 'banner.builtin.mountain', svg: MOUNTAIN_SVG },
  { id: 'forest', labelKey: 'banner.builtin.forest', svg: FOREST_SVG },
  { id: 'starry', labelKey: 'banner.builtin.starry', svg: STARRY_SVG },
  { id: 'sakura', labelKey: 'banner.builtin.sakura', svg: SAKURA_SVG },
  { id: 'clouds', labelKey: 'banner.builtin.clouds', svg: CLOUDS_SVG },
  { id: 'night', labelKey: 'banner.builtin.night', svg: NIGHT_SVG },
  { id: 'aurora', labelKey: 'banner.builtin.aurora', svg: AURORA_SVG },
  { id: 'dusk', labelKey: 'banner.builtin.dusk', svg: DUSK_SVG },
  { id: 'desert', labelKey: 'banner.builtin.desert', svg: DESERT_SVG },
  { id: 'meadow', labelKey: 'banner.builtin.meadow', svg: MEADOW_SVG },
  { id: 'waves', labelKey: 'banner.builtin.waves', svg: WAVES_SVG },
  { id: 'autumn', labelKey: 'banner.builtin.autumn', svg: AUTUMN_SVG },
  { id: 'winter', labelKey: 'banner.builtin.winter', svg: WINTER_SVG },
  { id: 'rain', labelKey: 'banner.builtin.rain', svg: RAIN_SVG },
  { id: 'nebula', labelKey: 'banner.builtin.nebula', svg: NEBULA_SVG },
  { id: 'peach', labelKey: 'banner.builtin.peach', svg: PEACH_SVG },
  { id: 'lavender', labelKey: 'banner.builtin.lavender', svg: LAVENDER_SVG },
  { id: 'canyon', labelKey: 'banner.builtin.canyon', svg: CANYON_SVG },
  { id: 'glacier', labelKey: 'banner.builtin.glacier', svg: GLACIER_SVG },
  { id: 'mist', labelKey: 'banner.builtin.mist', svg: MIST_SVG },
  { id: 'candy', labelKey: 'banner.builtin.candy', svg: CANDY_SVG },
  { id: 'ink', labelKey: 'banner.builtin.ink', svg: INK_SVG },
  { id: 'bamboo', labelKey: 'banner.builtin.bamboo', svg: BAMBOO_SVG },
  { id: 'cosmos', labelKey: 'banner.builtin.cosmos', svg: COSMOS_SVG },
  { id: 'rainbow', labelKey: 'banner.builtin.rainbow', svg: RAINBOW_SVG },
  { id: 'coral', labelKey: 'banner.builtin.coral', svg: CORAL_SVG },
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

/** Sentinel stored in `defaultBanner` meaning "pick a random built-in banner for every new note". */
export const RANDOM_BANNER_VALUE = 'random';

/** Random built-in banner reference (`a-timeline:<id>`), injectable RNG for tests. */
export function randomBuiltinBanner(random: () => number = Math.random): string {
  const value = typeof random === 'function' ? random() : Math.random();
  const raw = Number.isFinite(value) ? Math.floor(value * BUILTIN_BANNERS.length) : 0;
  const index = Math.min(BUILTIN_BANNERS.length - 1, Math.max(0, raw));
  return BUILTIN_BANNER_PREFIX + BUILTIN_BANNERS[index].id;
}

/** Resolve the "default banner for new notes" setting into a concrete banner ref. */
export function resolveDefaultBanner(setting: string | null | undefined, random: () => number = Math.random): string {
  const value = typeof setting === 'string' ? setting.trim() : '';
  return value.toLowerCase() === RANDOM_BANNER_VALUE ? randomBuiltinBanner(random) : value;
}
