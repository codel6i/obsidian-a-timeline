"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => main_default
});
module.exports = __toCommonJS(main_exports);

// src/plugin.ts
var import_obsidian9 = require("obsidian");

// src/paths.ts
function normalizeFolder(folder) {
  return (folder || "").trim().replace(/\\/g, "/").replace(/\/{2,}/g, "/").replace(/^\/+|\/+$/g, "");
}
function normalizeVaultPath(path) {
  return (path || "").trim().replace(/\\/g, "/").replace(/\/{2,}/g, "/").replace(/^\/+/, "");
}
function isPathInFolder(path, folder) {
  const normalized = normalizeFolder(folder);
  if (!normalized) return true;
  return path === normalized || path.startsWith(`${normalized}/`);
}
function stripExtension(name) {
  const index = name.lastIndexOf(".");
  return index <= 0 ? name : name.slice(0, index);
}
function parentFolder(path) {
  const index = path.lastIndexOf("/");
  return index < 0 ? "" : path.slice(0, index);
}
function relativeToFolder(path, folder) {
  const normalized = normalizeFolder(folder);
  if (!normalized) return path;
  if (path === normalized) return "";
  if (path.startsWith(normalized + "/")) return path.slice(normalized.length + 1);
  return path;
}

// src/builtin-banners.ts
var BUILTIN_BANNER_PREFIX = "a-timeline:";
var SEA_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f4"/><stop offset="0.52" stop-color="#d9f0fb"/><stop offset="0.53" stop-color="#3f8fbf"/><stop offset="1" stop-color="#0f3d60"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><circle cx="566" cy="128" r="44" fill="#fff3c0"/><path d="M0 258c120-16 200-16 300 0s220 34 320 8 120-22 180-16v150H0z" fill="#1b5f8c" opacity="0.55"/><path d="M0 306c130-20 250 6 380 12s250-16 420-30v112H0z" fill="#0d3a5b" opacity="0.65"/></svg>';
var SUNRISE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset="0.5" stop-color="#ff8f6b"/><stop offset="1" stop-color="#5b3a86"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><circle cx="400" cy="236" r="66" fill="#fff0b3"/><path d="M0 300l150-96 110 72 140-104 150 108 130-64 120 84v100H0z" fill="#3a2358" opacity="0.75"/><path d="M0 340l180-48 160 44 180-36 280 46v54H0z" fill="#261440" opacity="0.85"/></svg>';
var MOUNTAIN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeeff"/><stop offset="1" stop-color="#6ea7d3"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><circle cx="628" cy="94" r="36" fill="#fff8dc"/><path d="M0 400V330l160-180 140 150 130-170 130 150 120-90 120 130v80z" fill="#3f6d96"/><path d="M400 130l36 42-22-4-14 20-16-18-18 6z" fill="#f2fbff" opacity="0.9"/><path d="M160 150l30 34-18-4-12 18-14-16-16 4z" fill="#f2fbff" opacity="0.8"/><path d="M0 400V352l130 24 150-30 160 26 160-30 200 22v36z" fill="#24496b"/></svg>';
var FOREST_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf8e1"/><stop offset="1" stop-color="#a9d9b7"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><circle cx="640" cy="92" r="34" fill="#fffbe0"/><path d="M60 400l80-210 80 210z" fill="#2f6b4f"/><path d="M190 400l92-250 92 250z" fill="#275c45"/><path d="M340 400l86-230 86 230z" fill="#2f6b4f"/><path d="M500 400l96-260 96 260z" fill="#1f4d3a"/><path d="M650 400l70-190 70 190z" fill="#2f6b4f"/><rect y="370" width="800" height="30" fill="#1b3b2d" opacity="0.8"/></svg>';
var STARRY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1533"/><stop offset="1" stop-color="#2a3c74"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><g fill="#ffffff"><circle cx="90" cy="70" r="2"/><circle cx="210" cy="120" r="1.5"/><circle cx="320" cy="60" r="2.2"/><circle cx="450" cy="130" r="1.4"/><circle cx="540" cy="52" r="1.8"/><circle cx="700" cy="140" r="2"/><circle cx="760" cy="60" r="1.5"/><circle cx="160" cy="210" r="1.2"/><circle cx="610" cy="220" r="1.6"/><circle cx="380" cy="200" r="1.3"/></g><circle cx="620" cy="96" r="40" fill="#f6f1c8"/><path d="M0 400V320c90-28 170-28 260-6s190 40 290 12 160-32 250-18v92z" fill="#101f3d"/></svg>';
var SAKURA_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3ee"/><stop offset="1" stop-color="#ffc2d6"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><path d="M0 90c140 40 240 22 360 92" stroke="#7a4a5a" stroke-width="10" fill="none" stroke-linecap="round"/><g fill="#ff8fb3"><ellipse cx="210" cy="150" rx="18" ry="11" transform="rotate(30 210 150)"/><ellipse cx="330" cy="120" rx="16" ry="10" transform="rotate(-25 330 120)"/><ellipse cx="470" cy="180" rx="20" ry="12" transform="rotate(15 470 180)"/><ellipse cx="580" cy="110" rx="16" ry="10" transform="rotate(-40 580 110)"/><ellipse cx="660" cy="210" rx="18" ry="11" transform="rotate(30 660 210)"/><ellipse cx="120" cy="260" rx="16" ry="10" transform="rotate(-15 120 260)"/></g><path d="M0 400V330c120-20 230 10 350 14s260-14 450-30v86z" fill="#f2a7c0" opacity="0.7"/></svg>';
var CLOUDS_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9ff"/><stop offset="1" stop-color="#eef8ff"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><g fill="#ffffff" opacity="0.92"><circle cx="180" cy="160" r="46"/><circle cx="240" cy="170" r="38"/><circle cx="120" cy="176" r="32"/><circle cx="560" cy="110" r="40"/><circle cx="620" cy="122" r="32"/><circle cx="500" cy="124" r="28"/><circle cx="420" cy="300" r="44"/><circle cx="486" cy="308" r="34"/><circle cx="356" cy="312" r="28"/><rect x="90" y="168" width="190" height="30" rx="15"/><rect x="480" y="118" width="180" height="28" rx="14"/><rect x="336" y="300" width="180" height="30" rx="15"/></g></svg>';
var NIGHT_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1a4a"/><stop offset="1" stop-color="#3a2e6e"/></linearGradient></defs><rect width="800" height="400" fill="url(#sky)"/><g fill="#fff" opacity="0.8"><circle cx="120" cy="80" r="2"/><circle cx="260" cy="60" r="1.5"/><circle cx="420" cy="110" r="1.8"/><circle cx="560" cy="50" r="1.4"/><circle cx="720" cy="120" r="1.7"/></g><circle cx="610" cy="98" r="42" fill="#f3ecc0"/><path d="M0 400V330l150-40 130 30 150-50 140 40 130-20 100 30v80z" fill="#191436"/></svg>';
var svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400">${inner}</svg>`;
var AURORA_SVG = svg(
  '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071a33"/><stop offset="1" stop-color="#10365b"/></linearGradient><linearGradient id="au" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6ef0c2" stop-opacity="0"/><stop offset="0.5" stop-color="#6ef0c2" stop-opacity="0.65"/><stop offset="1" stop-color="#7d9cff" stop-opacity="0"/></linearGradient></defs><rect width="800" height="400" fill="url(#bg)"/><path d="M-40 250C120 110 260 290 420 170S700 80 860 190V0H-40Z" fill="url(#au)" opacity="0.7"/><path d="M-40 210C140 300 300 120 470 235S720 185 860 255V0H-40Z" fill="#7d9cff" opacity="0.28"/><g fill="#fff"><circle cx="110" cy="70" r="1.6"/><circle cx="260" cy="46" r="1.2"/><circle cx="420" cy="80" r="1.5"/><circle cx="600" cy="50" r="1.3"/><circle cx="720" cy="96" r="1.7"/><circle cx="500" cy="30" r="1"/></g><path d="M0 400V332l180-42 160 32 180-44 280 40V400Z" fill="#061a2b"/>'
);
var DUSK_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#31215e"/><stop offset="0.45" stop-color="#b34d7a"/><stop offset="0.75" stop-color="#ff9663"/><stop offset="1" stop-color="#ffd48a"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="400" cy="288" r="58" fill="#fff1bd" opacity="0.95"/><path d="M0 400V320l170-52 150 30 170-40 160 34 150-24v132Z" fill="#2a1c46" opacity="0.86"/><path d="M0 400V356l220-22 210 16 210-22 160 20v52Z" fill="#1b1230" opacity="0.9"/>'
);
var DESERT_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6b0"/><stop offset="1" stop-color="#ffb066"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="560" cy="140" r="56" fill="#fff6d6" opacity="0.9"/><path d="M0 296c120-54 220-66 330-34s240 52 470-10v148H0Z" fill="#e79a55"/><path d="M0 340c130-40 250-30 380-6s260 24 420-18v84H0Z" fill="#c6743a"/>'
);
var MEADOW_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9ff"/><stop offset="1" stop-color="#f1fbff"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="640" cy="92" r="36" fill="#fffbe2"/><path d="M0 400V280c150-40 270-10 400-24s260-20 400-8v152Z" fill="#8fd18e"/><path d="M0 400V322c140-24 260 6 390 0s270-22 410-14v92Z" fill="#5fae72"/><g fill="#fff" opacity="0.85"><circle cx="160" cy="330" r="4"/><circle cx="230" cy="352" r="3"/><circle cx="520" cy="340" r="3.5"/><circle cx="610" cy="360" r="3"/></g>'
);
var WAVES_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6f0ff"/><stop offset="0.45" stop-color="#7cc5e8"/><stop offset="1" stop-color="#0f4c75"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="5"><path d="M0 230c90-30 170 20 260-4s180-42 270-16 180 44 270 18"/><path d="M0 280c90-30 170 20 260-4s180-42 270-16 180 44 270 18"/><path d="M0 330c90-30 170 20 260-4s180-42 270-16 180 44 270 18"/></g>'
);
var AUTUMN_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe1b8"/><stop offset="0.5" stop-color="#f6a44b"/><stop offset="1" stop-color="#b7481f"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 60c120 40 200 60 320 130" stroke="#7d3a1c" stroke-width="12" fill="none" stroke-linecap="round"/><g fill="#c55a22" opacity="0.9"><ellipse cx="150" cy="130" rx="26" ry="14" transform="rotate(25 150 130)"/><ellipse cx="330" cy="160" rx="30" ry="15" transform="rotate(-20 330 160)"/><ellipse cx="470" cy="120" rx="24" ry="13" transform="rotate(35 470 120)"/></g><g fill="#e8893a"><ellipse cx="220" cy="230" rx="20" ry="11" transform="rotate(-35 220 230)"/><ellipse cx="560" cy="190" rx="26" ry="13" transform="rotate(18 560 190)"/><ellipse cx="660" cy="88" rx="20" ry="11" transform="rotate(-25 660 88)"/></g><path d="M0 400V352c130-26 250 10 380 8s260-24 420-6v46Z" fill="#8f3416" opacity="0.7"/>'
);
var WINTER_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcecff"/><stop offset="1" stop-color="#f7fbff"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 400V300l150-120 130 90 120-130 140 120 130-70 130 100v110Z" fill="#c3d9ee"/><path d="M0 400V344c140-34 260 6 400 2s260-24 400-10v64Z" fill="#fff"/><g fill="#fff" opacity="0.9"><circle cx="90" cy="80" r="3"/><circle cx="220" cy="50" r="2"/><circle cx="380" cy="96" r="2.6"/><circle cx="540" cy="60" r="2.2"/><circle cx="700" cy="120" r="3"/><circle cx="640" cy="40" r="1.8"/></g>'
);
var RAIN_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101f3a"/><stop offset="1" stop-color="#2b4a72"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="600" cy="120" r="60" fill="#e8f1ff" opacity="0.14"/><g stroke="#bcd8f5" stroke-opacity="0.35" stroke-width="2"><path d="M60 40l-18 70"/><path d="M140 90l-18 70"/><path d="M220 30l-18 70"/><path d="M300 110l-18 70"/><path d="M380 50l-18 70"/><path d="M460 120l-18 70"/><path d="M540 40l-18 70"/><path d="M620 100l-18 70"/><path d="M700 60l-18 70"/><path d="M760 140l-18 70"/></g><path d="M0 400V330c140-20 260 16 400 8s260-24 400-10v72Z" fill="#0a1730"/>'
);
var NEBULA_SVG = svg(
  '<defs><radialGradient id="g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff8ad4" stop-opacity="0.75"/><stop offset="0.55" stop-color="#7b5cff" stop-opacity="0.35"/><stop offset="1" stop-color="#7b5cff" stop-opacity="0"/></radialGradient></defs><rect width="800" height="400" fill="#140a2e"/><ellipse cx="400" cy="200" rx="380" ry="220" fill="url(#g)"/><g fill="#fff"><circle cx="120" cy="70" r="1.6"/><circle cx="250" cy="130" r="1.2"/><circle cx="330" cy="60" r="1.8"/><circle cx="520" cy="90" r="1.3"/><circle cx="610" cy="170" r="1.7"/><circle cx="700" cy="80" r="1.2"/><circle cx="470" cy="280" r="1.1"/><circle cx="160" cy="300" r="1.4"/></g>'
);
var PEACH_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe6dc"/><stop offset="0.5" stop-color="#ffd0bd"/><stop offset="1" stop-color="#ffb7a6"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="180" cy="120" r="120" fill="#ff9c8a" opacity="0.25"/><circle cx="620" cy="300" r="150" fill="#ffc2ae" opacity="0.4"/><circle cx="500" cy="90" r="60" fill="#fff3ea" opacity="0.6"/>'
);
var LAVENDER_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe1ff"/><stop offset="0.55" stop-color="#d9bdf7"/><stop offset="1" stop-color="#8e6cc9"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g stroke="#7a5ab0" stroke-opacity="0.5" stroke-width="3" fill="none"><path d="M0 300L800 250"/><path d="M0 330L800 280"/><path d="M0 360L800 310"/></g><g fill="#a37ddb" opacity="0.9"><circle cx="80" cy="296" r="6"/><circle cx="180" cy="286" r="6"/><circle cx="280" cy="276" r="6"/><circle cx="380" cy="266" r="6"/><circle cx="480" cy="256" r="6"/><circle cx="580" cy="246" r="6"/><circle cx="680" cy="236" r="6"/></g>'
);
var CANYON_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdcb4"/><stop offset="0.5" stop-color="#f09a5a"/><stop offset="1" stop-color="#a33f22"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 400V250l120-40 90 50 110-80 120 60 100-30 140 60 120-20v150Z" fill="#d0703e"/><path d="M0 400V300l150-30 140 40 130-40 160 30 220-20v120Z" fill="#a8431f"/>'
);
var GLACIER_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff5ff"/><stop offset="0.6" stop-color="#a8dcf3"/><stop offset="1" stop-color="#4f9ec4"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><polygon points="0,400 0,300 170,140 330,300 420,220 520,330 620,200 800,330 800,400" fill="#f3fbff" opacity="0.85"/><polygon points="170,140 210,190 130,190" fill="#fff"/><polygon points="620,200 660,250 580,250" fill="#fff"/><path d="M0 400V350l200 10 200-20 200 14 200-16v62Z" fill="#2f7ea4" opacity="0.6"/>'
);
var MIST_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eef4"/><stop offset="1" stop-color="#b9cbd8"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g fill="#8aa3b4" opacity="0.55"><polygon points="120,400 150,220 180,400"/><polygon points="170,400 205,260 240,400"/><polygon points="560,400 590,230 620,400"/><polygon points="610,400 645,270 680,400"/></g><g fill="#fff" opacity="0.55"><rect x="0" y="250" width="800" height="40"/><rect x="0" y="310" width="800" height="30"/></g>'
);
var CANDY_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe1ec"/><stop offset="0.35" stop-color="#fff3c4"/><stop offset="0.7" stop-color="#c8f4e4"/><stop offset="1" stop-color="#cfe2ff"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="200" cy="120" r="70" fill="#ffb3c7" opacity="0.6"/><circle cx="610" cy="250" r="90" fill="#a9d8ff" opacity="0.55"/><circle cx="430" cy="60" r="40" fill="#fff" opacity="0.6"/>'
);
var INK_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf5e8"/><stop offset="1" stop-color="#efe7d2"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 400V300l140-90 100 60 110-100 120 90 120-60 110 80 100-50v170Z" fill="#3a3a3a" opacity="0.75"/><path d="M0 400V340c160-20 300 10 460 2s250-18 340-6v64Z" fill="#1d1d1d" opacity="0.65"/><circle cx="700" cy="90" r="26" fill="#c0392b" opacity="0.85"/>'
);
var BAMBOO_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0fbf0"/><stop offset="1" stop-color="#cfe8cf"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g fill="#4c8f5a" opacity="0.8"><rect x="140" y="0" width="26" height="400" rx="8"/><rect x="320" y="0" width="18" height="400" rx="6"/><rect x="520" y="0" width="30" height="400" rx="9"/><rect x="660" y="0" width="16" height="400" rx="6"/></g><g stroke="#2f6b3e" stroke-width="3" opacity="0.8"><path d="M140 120h26"/><path d="M140 260h26"/><path d="M520 90h30"/><path d="M520 230h30"/><path d="M320 160h18"/><path d="M660 200h16"/></g><g fill="#6cae77"><ellipse cx="220" cy="120" rx="34" ry="9" transform="rotate(-18 220 120)"/><ellipse cx="460" cy="200" rx="30" ry="8" transform="rotate(16 460 200)"/><ellipse cx="600" cy="120" rx="28" ry="8" transform="rotate(-14 600 120)"/></g>'
);
var COSMOS_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a0a2e"/><stop offset="1" stop-color="#2a1c58"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><circle cx="560" cy="190" r="86" fill="#ffb86b" opacity="0.85"/><ellipse cx="560" cy="190" rx="150" ry="34" fill="none" stroke="#ffd9a8" stroke-width="6" opacity="0.6"/><g fill="#fff"><circle cx="120" cy="60" r="1.8"/><circle cx="220" cy="140" r="1.2"/><circle cx="330" cy="70" r="1.5"/><circle cx="430" cy="300" r="1.3"/><circle cx="690" cy="90" r="1.6"/></g>'
);
var RAINBOW_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf6ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><g fill="none" stroke-width="14" opacity="0.75"><path d="M120 400a280 280 0 0 1 560 0" stroke="#ff8a8a"/><path d="M148 400a252 252 0 0 1 504 0" stroke="#ffc47e"/><path d="M176 400a224 224 0 0 1 448 0" stroke="#ffe98a"/><path d="M204 400a196 196 0 0 1 392 0" stroke="#9ee6a8"/><path d="M232 400a168 168 0 0 1 336 0" stroke="#8fc9ff"/><path d="M260 400a140 140 0 0 1 280 0" stroke="#b39aff"/></g>'
);
var CORAL_SVG = svg(
  '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff8f2"/><stop offset="1" stop-color="#8fe0d6"/></linearGradient></defs><rect width="800" height="400" fill="url(#s)"/><path d="M0 400V300c120-40 220 20 330 0s230-60 470-20v120Z" fill="#4fc3b8" opacity="0.55"/><g fill="#ff8f9c" opacity="0.85"><circle cx="180" cy="250" r="26"/><circle cx="240" cy="290" r="18"/><circle cx="560" cy="230" r="30"/><circle cx="630" cy="270" r="20"/></g><g fill="#ffc2c9"><circle cx="330" cy="300" r="14"/><circle cx="470" cy="320" r="16"/></g>'
);
var BUILTIN_BANNERS = [
  { id: "sea", labelKey: "banner.builtin.sea", svg: SEA_SVG },
  { id: "sunrise", labelKey: "banner.builtin.sunrise", svg: SUNRISE_SVG },
  { id: "mountain", labelKey: "banner.builtin.mountain", svg: MOUNTAIN_SVG },
  { id: "forest", labelKey: "banner.builtin.forest", svg: FOREST_SVG },
  { id: "starry", labelKey: "banner.builtin.starry", svg: STARRY_SVG },
  { id: "sakura", labelKey: "banner.builtin.sakura", svg: SAKURA_SVG },
  { id: "clouds", labelKey: "banner.builtin.clouds", svg: CLOUDS_SVG },
  { id: "night", labelKey: "banner.builtin.night", svg: NIGHT_SVG },
  { id: "aurora", labelKey: "banner.builtin.aurora", svg: AURORA_SVG },
  { id: "dusk", labelKey: "banner.builtin.dusk", svg: DUSK_SVG },
  { id: "desert", labelKey: "banner.builtin.desert", svg: DESERT_SVG },
  { id: "meadow", labelKey: "banner.builtin.meadow", svg: MEADOW_SVG },
  { id: "waves", labelKey: "banner.builtin.waves", svg: WAVES_SVG },
  { id: "autumn", labelKey: "banner.builtin.autumn", svg: AUTUMN_SVG },
  { id: "winter", labelKey: "banner.builtin.winter", svg: WINTER_SVG },
  { id: "rain", labelKey: "banner.builtin.rain", svg: RAIN_SVG },
  { id: "nebula", labelKey: "banner.builtin.nebula", svg: NEBULA_SVG },
  { id: "peach", labelKey: "banner.builtin.peach", svg: PEACH_SVG },
  { id: "lavender", labelKey: "banner.builtin.lavender", svg: LAVENDER_SVG },
  { id: "canyon", labelKey: "banner.builtin.canyon", svg: CANYON_SVG },
  { id: "glacier", labelKey: "banner.builtin.glacier", svg: GLACIER_SVG },
  { id: "mist", labelKey: "banner.builtin.mist", svg: MIST_SVG },
  { id: "candy", labelKey: "banner.builtin.candy", svg: CANDY_SVG },
  { id: "ink", labelKey: "banner.builtin.ink", svg: INK_SVG },
  { id: "bamboo", labelKey: "banner.builtin.bamboo", svg: BAMBOO_SVG },
  { id: "cosmos", labelKey: "banner.builtin.cosmos", svg: COSMOS_SVG },
  { id: "rainbow", labelKey: "banner.builtin.rainbow", svg: RAINBOW_SVG },
  { id: "coral", labelKey: "banner.builtin.coral", svg: CORAL_SVG }
];
var BANNERS_BY_ID = new Map(BUILTIN_BANNERS.map((banner) => [banner.id, banner]));
function builtinBannerId(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed.startsWith(BUILTIN_BANNER_PREFIX)) return null;
  const id = trimmed.slice(BUILTIN_BANNER_PREFIX.length).trim();
  return BANNERS_BY_ID.has(id) ? id : null;
}
function builtinBannerUrl(value) {
  const id = builtinBannerId(value);
  if (!id) return null;
  const banner = BANNERS_BY_ID.get(id);
  return banner ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(banner.svg) : null;
}
function canonicalBannerRef(value) {
  const id = builtinBannerId(value);
  return id ? BUILTIN_BANNER_PREFIX + id : "";
}
var RANDOM_BANNER_VALUE = "random";
function randomBuiltinBanner(random = Math.random) {
  const value = typeof random === "function" ? random() : Math.random();
  const raw = Number.isFinite(value) ? Math.floor(value * BUILTIN_BANNERS.length) : 0;
  const index = Math.min(BUILTIN_BANNERS.length - 1, Math.max(0, raw));
  return BUILTIN_BANNER_PREFIX + BUILTIN_BANNERS[index].id;
}
function resolveDefaultBanner(setting, random = Math.random) {
  const value = typeof setting === "string" ? setting.trim() : "";
  return value.toLowerCase() === RANDOM_BANNER_VALUE ? randomBuiltinBanner(random) : value;
}

// src/date-utils.ts
var ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
var EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var ZH_WEEKDAYS = ["\u5468\u65E5", "\u5468\u4E00", "\u5468\u4E8C", "\u5468\u4E09", "\u5468\u56DB", "\u5468\u4E94", "\u5468\u516D"];
var EN_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function pad2(value) {
  return value < 10 ? `0${value}` : String(value);
}
function toIsoDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}
function fromIsoDate(iso) {
  const parts = iso.split("-").map((n) => parseInt(n, 10));
  const year = Number.isFinite(parts[0]) ? parts[0] : 1970;
  const month = Number.isFinite(parts[1]) ? parts[1] : 1;
  const day = Number.isFinite(parts[2]) ? parts[2] : 1;
  return new Date(year, month - 1, day);
}
function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}
function isValidIsoDate(value) {
  const match = ISO_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > daysInMonth(year, month - 1)) return false;
  return true;
}
function todayIso(now = /* @__PURE__ */ new Date()) {
  return toIsoDate(now);
}
function addDaysIso(iso, days) {
  const date = fromIsoDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}
function daysBetween(a, b) {
  const toUtc = (iso) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
  return Math.round(Math.abs(toUtc(a) - toUtc(b)) / 864e5);
}
function shiftMonth(year, month, delta) {
  const total = year * 12 + month + delta;
  return { year: Math.floor(total / 12), month: (total % 12 + 12) % 12 };
}
function weekdayIndex(iso) {
  return fromIsoDate(iso).getDay();
}
var TOKENS = ["YYYY", "YY", "MM", "M", "DD", "D"];
function tokenizePattern(pattern) {
  const parts = [];
  let literal = "";
  let index = 0;
  while (index < pattern.length) {
    const char = pattern[index];
    if (char === "[") {
      const close = pattern.indexOf("]", index + 1);
      if (close > index) {
        literal += pattern.slice(index + 1, close);
        index = close + 1;
        continue;
      }
    }
    const token = TOKENS.find((candidate) => pattern.startsWith(candidate, index));
    if (token) {
      if (literal) {
        parts.push({ text: literal });
        literal = "";
      }
      parts.push({ token, text: token });
      index += token.length;
      continue;
    }
    literal += char;
    index += 1;
  }
  if (literal) parts.push({ text: literal });
  return parts;
}
function formatDateByPattern(date, pattern) {
  return tokenizePattern(pattern).map((part) => {
    switch (part.token) {
      case "YYYY":
        return String(date.getFullYear());
      case "YY":
        return pad2(date.getFullYear() % 100);
      case "MM":
        return pad2(date.getMonth() + 1);
      case "M":
        return String(date.getMonth() + 1);
      case "DD":
        return pad2(date.getDate());
      case "D":
        return String(date.getDate());
      default:
        return part.text;
    }
  }).join("");
}
var TOKEN_REGEX_SRC = {
  YYYY: "(\\d{4})",
  YY: "(\\d{2})",
  MM: "(\\d{2})",
  M: "(\\d{1,2})",
  DD: "(\\d{2})",
  D: "(\\d{1,2})"
};
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function parseDateFromFileName(name, pattern) {
  if (!pattern) return null;
  const parts = tokenizePattern(pattern);
  const tokens = [];
  let source = "^";
  for (const part of parts) {
    if (part.token) {
      source += TOKEN_REGEX_SRC[part.token];
      tokens.push(part.token);
    } else {
      source += escapeRegExp(part.text);
    }
  }
  const result = new RegExp(source).exec(name);
  if (!result) return null;
  let year = 0;
  let month = 0;
  let day = 0;
  tokens.forEach((token, index) => {
    const value = parseInt(result[index + 1], 10);
    if (token === "YYYY") year = value;
    else if (token === "YY") year = 2e3 + value;
    else if (token === "MM" || token === "M") month = value;
    else if (token === "DD" || token === "D") day = value;
  });
  if (!year || !month || !day) return null;
  const iso = `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`;
  return isValidIsoDate(iso) ? iso : null;
}
function parseDateValue(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : toIsoDate(value);
  }
  if (typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : toIsoDate(date);
  }
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw) return null;
  let match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/.exec(raw);
  if (!match) match = /^(\d{4})(\d{2})(\d{2})$/.exec(raw);
  if (!match) return null;
  const iso = `${match[1]}-${pad2(Number(match[2]))}-${pad2(Number(match[3]))}`;
  return isValidIsoDate(iso) ? iso : null;
}
function formatIsoForDisplay(iso, lang) {
  const date = fromIsoDate(iso);
  if (lang === "zh") {
    return `${date.getFullYear()}\u5E74${date.getMonth() + 1}\u6708${date.getDate()}\u65E5`;
  }
  return `${EN_MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}
function weekdayName(iso, lang) {
  const index = weekdayIndex(iso);
  return lang === "zh" ? ZH_WEEKDAYS[index] : EN_WEEKDAYS[index];
}
function formatMonthTitle(year, month, lang) {
  if (lang === "zh") return `${year}\u5E74${month + 1}\u6708`;
  return `${EN_MONTHS[month]} ${year}`;
}
function relativeDayLabel(iso, today, lang) {
  if (!isValidIsoDate(iso) || !isValidIsoDate(today)) return null;
  const diff = Math.round(
    (Date.UTC(
      Number(iso.slice(0, 4)),
      Number(iso.slice(5, 7)) - 1,
      Number(iso.slice(8, 10))
    ) - Date.UTC(
      Number(today.slice(0, 4)),
      Number(today.slice(5, 7)) - 1,
      Number(today.slice(8, 10))
    )) / 864e5
  );
  if (lang === "zh") {
    if (diff === 0) return "\u4ECA\u5929";
    if (diff === -1) return "\u6628\u5929";
    if (diff === 1) return "\u660E\u5929";
    return null;
  }
  if (diff === 0) return "Today";
  if (diff === -1) return "Yesterday";
  if (diff === 1) return "Tomorrow";
  return null;
}

// src/mood.ts
var DEFAULT_MOOD_COLORS = {
  [-2]: "#2e9d5b",
  [-1]: "#7cb342",
  [0]: "#9aa0a6",
  [1]: "#e8913a",
  [2]: "#d9534f"
};
var MOOD_OPTIONS = [
  { score: -2, labelKey: "mood.awful", color: DEFAULT_MOOD_COLORS[-2], emoji: "\u{1F61E}" },
  { score: -1, labelKey: "mood.bad", color: DEFAULT_MOOD_COLORS[-1], emoji: "\u{1F615}" },
  { score: 0, labelKey: "mood.neutral", color: DEFAULT_MOOD_COLORS[0], emoji: "\u{1F610}" },
  { score: 1, labelKey: "mood.good", color: DEFAULT_MOOD_COLORS[1], emoji: "\u{1F642}" },
  { score: 2, labelKey: "mood.great", color: DEFAULT_MOOD_COLORS[2], emoji: "\u{1F604}" }
];
var HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
function normalizeHexColor(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!HEX_COLOR_RE.test(trimmed)) return null;
  let hex = trimmed.slice(1).toLowerCase();
  if (hex.length === 3) hex = hex.split("").map((char) => char + char).join("");
  return "#" + hex;
}
function normalizeMoodColors(raw) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const result = { ...DEFAULT_MOOD_COLORS };
  for (const option of MOOD_OPTIONS) {
    const value = normalizeHexColor(source[String(option.score)]);
    if (value) result[option.score] = value;
  }
  return result;
}
function isMoodScore(value) {
  return value === -2 || value === -1 || value === 0 || value === 1 || value === 2;
}
function moodColor(score, colors) {
  const custom = colors ? normalizeHexColor(colors[score]) : null;
  return custom ?? DEFAULT_MOOD_COLORS[score] ?? "#9aa0a6";
}
function moodOption(score) {
  return MOOD_OPTIONS.find((option) => option.score === score) ?? MOOD_OPTIONS[2];
}
function normalizeLabels(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = /* @__PURE__ */ new Set();
  const result = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const label = item.trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(label);
    if (result.length >= 20) break;
  }
  return result;
}
function normalizeMoodRecord(raw, fallbackTime = "") {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const record = raw;
  if (!isMoodScore(record.score)) return null;
  const recordedAt = typeof record.recordedAt === "string" && record.recordedAt.trim() ? record.recordedAt : fallbackTime;
  const updatedAt = typeof record.updatedAt === "string" && record.updatedAt.trim() ? record.updatedAt : recordedAt;
  return {
    score: record.score,
    labels: normalizeLabels(record.labels),
    note: typeof record.note === "string" ? record.note.trim().slice(0, 500) : "",
    recordedAt,
    updatedAt
  };
}
function emptyMoodMetadata() {
  return { version: 1, updatedAt: "", moods: {} };
}
function parseMoodMetadata(text) {
  if (!text) return emptyMoodMetadata();
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    return emptyMoodMetadata();
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return emptyMoodMetadata();
  const source = raw;
  const hasNestedMoods = source.moods && typeof source.moods === "object" && !Array.isArray(source.moods);
  const candidate = hasNestedMoods ? source.moods : Object.keys(source).some((key) => isValidIsoDate(key)) ? source : null;
  if (!candidate) return emptyMoodMetadata();
  const moods = {};
  for (const [date, value] of Object.entries(candidate)) {
    if (!isValidIsoDate(date)) continue;
    const record = normalizeMoodRecord(value);
    if (record) moods[date] = record;
  }
  return {
    version: 1,
    updatedAt: typeof source.updatedAt === "string" ? source.updatedAt : "",
    moods
  };
}
function serializeMoodMetadata(records, updatedAt) {
  const sorted = {};
  for (const date of Object.keys(records).sort()) sorted[date] = records[date];
  return `${JSON.stringify({ version: 1, updatedAt, moods: sorted }, null, 2)}
`;
}
var MoodStore = class {
  constructor(port, now = () => (/* @__PURE__ */ new Date()).toISOString()) {
    this.port = port;
    this.now = now;
    __publicField(this, "records", {});
    __publicField(this, "loaded", false);
    __publicField(this, "listeners", /* @__PURE__ */ new Set());
    __publicField(this, "pendingWrite", Promise.resolve());
  }
  get isLoaded() {
    return this.loaded;
  }
  async load() {
    const raw = await this.port.read();
    this.records = parseMoodMetadata(raw).moods;
    this.loaded = true;
    this.notify();
  }
  getRecord(date) {
    return this.records[date];
  }
  getScore(date) {
    return this.records[date]?.score;
  }
  exportRecords() {
    const copy = {};
    for (const [date, record] of Object.entries(this.records)) {
      copy[date] = { ...record, labels: [...record.labels] };
    }
    return copy;
  }
  count() {
    return Object.keys(this.records).length;
  }
  async setRecord(date, input) {
    if (!isValidIsoDate(date)) throw new Error(`Invalid date: ${date}`);
    if (!isMoodScore(input.score)) throw new Error("Invalid mood score");
    const now = this.now();
    const existing = this.records[date];
    const record = {
      score: input.score,
      labels: normalizeLabels(input.labels ?? existing?.labels ?? []),
      note: (input.note ?? existing?.note ?? "").trim().slice(0, 500),
      recordedAt: existing?.recordedAt ?? now,
      updatedAt: now
    };
    this.records = { ...this.records, [date]: record };
    await this.persist();
    this.notify();
    return record;
  }
  async removeRecord(date) {
    if (!this.records[date]) return false;
    const next = { ...this.records };
    delete next[date];
    this.records = next;
    await this.persist();
    this.notify();
    return true;
  }
  /**
   * Merge imported records into the store. "merge" skips records that are not
   * newer than the local one; "replace" swaps the whole map.
   */
  async importRecords(input, mode = "merge") {
    const now = this.now();
    const clean = {};
    for (const [date, raw] of Object.entries(input)) {
      if (!isValidIsoDate(date)) continue;
      const record = normalizeMoodRecord(raw, now);
      if (record) clean[date] = record;
    }
    let added = 0;
    let updated = 0;
    if (mode === "replace") {
      for (const date of Object.keys(clean)) {
        if (this.records[date]) updated += 1;
        else added += 1;
      }
      this.records = clean;
    } else {
      for (const [date, record] of Object.entries(clean)) {
        const existing = this.records[date];
        if (!existing) {
          this.records = { ...this.records, [date]: record };
          added += 1;
        } else if (record.updatedAt > existing.updatedAt) {
          this.records = { ...this.records, [date]: record };
          updated += 1;
        }
      }
    }
    const imported = added + updated;
    if (imported > 0 || mode === "replace") {
      await this.persist();
      this.notify();
    }
    return { imported, added, updated };
  }
  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  async flush() {
    await this.pendingWrite.catch(() => void 0);
  }
  async persist() {
    const payload = serializeMoodMetadata(this.records, this.now());
    const run = this.pendingWrite.catch(() => void 0).then(() => this.port.write(payload));
    this.pendingWrite = run;
    await run;
  }
  notify() {
    for (const listener of [...this.listeners]) listener();
  }
};

// src/settings.ts
var DEFAULT_SETTINGS = {
  dailyFolder: "Timeline/Daily",
  dateFormat: "YYYY-MM-DD",
  dateField: "date",
  templatePath: "",
  weekStart: "monday",
  language: "auto",
  metadataPath: "Timeline/timeline-metadata.json",
  showCalendarMood: true,
  showMoodBoard: true,
  moodMarkerStyle: "dot",
  moodColors: { ...DEFAULT_MOOD_COLORS },
  showNoteCountBadge: true,
  showExcerpt: true,
  showCover: true,
  showOnThisDay: true,
  timelinePageSize: 50,
  confirmCreate: true,
  defaultBanner: ""
};
function asBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}
function asString(value, fallback) {
  return typeof value === "string" ? value.trim() : fallback;
}
function normalizeSettings(input) {
  const raw = input && typeof input === "object" && !Array.isArray(input) ? input : {};
  const language = raw.language === "zh" || raw.language === "en" || raw.language === "auto" ? raw.language : DEFAULT_SETTINGS.language;
  const weekStart = raw.weekStart === "sunday" || raw.weekStart === "monday" ? raw.weekStart : DEFAULT_SETTINGS.weekStart;
  const moodMarkerStyle = raw.moodMarkerStyle === "bar" || raw.moodMarkerStyle === "dot" ? raw.moodMarkerStyle : DEFAULT_SETTINGS.moodMarkerStyle;
  const requestedPageSize = Number(raw.timelinePageSize);
  const pageSize = Number.isFinite(requestedPageSize) ? Math.min(500, Math.max(10, Math.round(requestedPageSize))) : DEFAULT_SETTINGS.timelinePageSize;
  const metadataPath = normalizeVaultPath(asString(raw.metadataPath, DEFAULT_SETTINGS.metadataPath));
  const requestedBanner = asString(raw.defaultBanner, DEFAULT_SETTINGS.defaultBanner);
  const defaultBanner = requestedBanner.toLowerCase() === RANDOM_BANNER_VALUE ? RANDOM_BANNER_VALUE : canonicalBannerRef(requestedBanner);
  return {
    dailyFolder: normalizeFolder(asString(raw.dailyFolder, DEFAULT_SETTINGS.dailyFolder)),
    dateFormat: asString(raw.dateFormat, DEFAULT_SETTINGS.dateFormat) || DEFAULT_SETTINGS.dateFormat,
    dateField: asString(raw.dateField, DEFAULT_SETTINGS.dateField) || DEFAULT_SETTINGS.dateField,
    templatePath: normalizeVaultPath(asString(raw.templatePath, DEFAULT_SETTINGS.templatePath)),
    weekStart,
    language,
    metadataPath: metadataPath || DEFAULT_SETTINGS.metadataPath,
    showCalendarMood: asBoolean(raw.showCalendarMood, DEFAULT_SETTINGS.showCalendarMood),
    showMoodBoard: asBoolean(raw.showMoodBoard, DEFAULT_SETTINGS.showMoodBoard),
    moodMarkerStyle,
    moodColors: normalizeMoodColors(raw.moodColors),
    showNoteCountBadge: asBoolean(raw.showNoteCountBadge, DEFAULT_SETTINGS.showNoteCountBadge),
    showExcerpt: asBoolean(raw.showExcerpt, DEFAULT_SETTINGS.showExcerpt),
    showCover: asBoolean(raw.showCover, DEFAULT_SETTINGS.showCover),
    showOnThisDay: asBoolean(raw.showOnThisDay, DEFAULT_SETTINGS.showOnThisDay),
    timelinePageSize: pageSize,
    confirmCreate: asBoolean(raw.confirmCreate, DEFAULT_SETTINGS.confirmCreate),
    defaultBanner
  };
}

// src/frontmatter.ts
var import_obsidian = require("obsidian");
function splitFrontmatter(content) {
  const normalized = content.replace(/^\uFEFF/, "");
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(normalized);
  if (!match) return { frontmatter: null, body: normalized };
  return { frontmatter: match[1], body: normalized.slice(match[0].length) };
}
function parseFrontmatter(content) {
  const { frontmatter } = splitFrontmatter(content);
  if (!frontmatter) return {};
  try {
    const parsed = (0, import_obsidian.parseYaml)(frontmatter);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}
function escapeRegExp2(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function setFrontmatterField(content, key, value) {
  const normalized = content.replace(/^\uFEFF/, "");
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(normalized);
  const line = value === null ? null : `${key}: ${JSON.stringify(value)}`;
  if (!match) {
    return line === null ? normalized : `---
${line}
---
${normalized}`;
  }
  const lines = match[1].split(/\r?\n/);
  const pattern = new RegExp("^" + escapeRegExp2(key) + "\\s*:");
  const index = lines.findIndex((entry) => pattern.test(entry));
  if (line === null) {
    if (index >= 0) lines.splice(index, 1);
  } else if (index >= 0) {
    lines[index] = line;
  } else {
    lines.push(line);
  }
  const block = lines.join("\n").replace(/\s+$/, "");
  const rest = normalized.slice(match[0].length);
  return block ? `---
${block}
---
` + rest : rest;
}
function yamlScalar(value) {
  if (/^[\w\u4e00-\u9fff][\w\u4e00-\u9fff /-]*$/.test(value) && !/^(true|false|null|yes|no)$/i.test(value)) return value;
  return JSON.stringify(value);
}
function setFrontmatterList(content, key, values) {
  const normalized = content.replace(/^\uFEFF/, "");
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(normalized);
  const block = values.length === 0 ? null : key + ":\n" + values.map((value) => "  - " + yamlScalar(value)).join("\n");
  if (!match) return block === null ? normalized : `---
${block}
---
` + normalized;
  const lines = match[1].split(/\r?\n/);
  const pattern = new RegExp("^" + escapeRegExp2(key) + "\\s*:");
  const index = lines.findIndex((entry) => pattern.test(entry));
  if (index >= 0) {
    let end = index + 1;
    while (end < lines.length && /^(\s+|- )/.test(lines[end])) end += 1;
    if (block === null) lines.splice(index, end - index);
    else lines.splice(index, end - index, ...block.split("\n"));
  } else if (block !== null) {
    lines.push(...block.split("\n"));
  }
  const text = lines.join("\n").replace(/\s+$/, "");
  const rest = normalized.slice(match[0].length);
  return text ? `---
${text}
---
` + rest : rest;
}

// src/note-index.ts
var IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i;
var CJK_RE = /[\u3400-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af]/g;
var DEFAULT_EXCERPT_LENGTH = 140;
var INLINE_TAG_RE = /(^|[\s(])#([\p{L}\p{N}_][\p{L}\p{N}_/-]*)/gu;
function isTruthyFlag(value) {
  return value === true || value === "true" || value === 1;
}
function stripMarkdown(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, " ").replace(/~~~[\s\S]*?~~~/g, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/!\[\[[^\]]*\]\]/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, "$2").replace(/\[\^[^\]]+\]/g, " ").replace(/\|/g, " ").replace(/^[ \t]*:?-{2,}:?(?:[ \t]+:?-{2,}:?)*[ \t]*$/gm, " ").replace(/^[ \t]*(?:[-*_][ \t]*){3,}$/gm, " ").replace(/^#{1,6}\s+/gm, "").replace(/^\s*>\s?/gm, "").replace(/^\s*(?:[-*+]|\d+[.)])\s+\[[ xX~-]\]\s*/gm, "").replace(/^\s*[-*+]\s+/gm, "").replace(/^\s*\d+[.)]\s+/gm, "").replace(/[*_`~]/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function dropLeadingTitleHeading(body, title) {
  const wanted = title.trim().toLowerCase();
  if (!wanted) return body;
  const lines = body.split("\n");
  let at = 0;
  while (at < lines.length && lines[at].trim() === "") at += 1;
  const heading = /^#{1,6}\s+(.+?)\s*#*\s*$/.exec(lines[at] ?? "");
  if (heading && heading[1].trim().toLowerCase() === wanted) lines[at] = "";
  return lines.join("\n");
}
function extractExcerpt(body, maxLength = DEFAULT_EXCERPT_LENGTH, title) {
  const text = stripMarkdown(title ? dropLeadingTitleHeading(body, title) : body);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}\u2026`;
}
function normalizeTag(raw) {
  return raw.trim().replace(/^#+/, "").replace(/[.,;:!?]+$/, "").trim();
}
function frontmatterTagList(value) {
  const out = [];
  const add = (raw) => {
    const tag = normalizeTag(raw);
    if (!tag) return;
    if (!out.some((existing) => existing.toLowerCase() === tag.toLowerCase())) out.push(tag);
  };
  if (typeof value === "string") {
    for (const part of value.split(/[,\s]+/)) add(part);
  } else if (Array.isArray(value)) {
    for (const item of value) if (typeof item === "string") add(item);
  }
  return out;
}
function tagFieldKey(frontmatter) {
  if (frontmatter && frontmatter.tags === void 0 && frontmatter.tag !== void 0) return "tag";
  return "tags";
}
function labelsToTags(labels) {
  const out = [];
  for (const label of labels) {
    const tag = normalizeTag(label).replace(/\s+/g, "-");
    if (!tag) continue;
    if (!out.some((existing) => existing.toLowerCase() === tag.toLowerCase())) out.push(tag);
  }
  return out;
}
function mergeMoodTags(existing, previousLabels, nextLabels) {
  const previous = labelsToTags(previousLabels).map((tag) => tag.toLowerCase());
  const next = labelsToTags(nextLabels);
  const nextKeys = new Set(next.map((tag) => tag.toLowerCase()));
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const tag of existing) {
    const key = tag.toLowerCase();
    if (previous.includes(key) && !nextKeys.has(key)) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(tag);
  }
  for (const tag of next) {
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(tag);
  }
  return out;
}
function extractTags(body, frontmatter) {
  const tags = /* @__PURE__ */ new Map();
  const add = (raw) => {
    const tag = normalizeTag(raw);
    if (!tag) return;
    const key = tag.toLowerCase();
    if (!tags.has(key)) tags.set(key, tag);
  };
  for (const tag of frontmatterTagList(frontmatter?.tags ?? frontmatter?.tag)) add(tag);
  INLINE_TAG_RE.lastIndex = 0;
  let match = INLINE_TAG_RE.exec(body);
  while (match !== null) {
    add(match[2]);
    match = INLINE_TAG_RE.exec(body);
  }
  return [...tags.values()];
}
function cleanLinkTarget(value) {
  return value.trim().replace(/^!?\[\[|\]\]$/g, "").split("|")[0].trim().replace(/^<|>$/g, "");
}
function extractCover(body, frontmatter) {
  const candidates = [frontmatter?.banner, frontmatter?.cover, frontmatter?.image, frontmatter?.thumbnail];
  for (const candidate of candidates) {
    const value = Array.isArray(candidate) ? candidate[0] : candidate;
    if (typeof value === "string" && value.trim()) return cleanLinkTarget(value);
  }
  const wikiEmbed = /!\[\[([^\]]+)\]\]/g;
  let match = wikiEmbed.exec(body);
  while (match !== null) {
    const target = match[1].split("|")[0].trim();
    if (IMAGE_EXT.test(target)) return target;
    match = wikiEmbed.exec(body);
  }
  const markdownImage = /!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g;
  match = markdownImage.exec(body);
  while (match !== null) {
    const target = cleanLinkTarget(match[1]);
    if (IMAGE_EXT.test(target) || /^https?:\/\//i.test(target)) return target;
    match = markdownImage.exec(body);
  }
  return null;
}
function extractTitle(body, frontmatter, fallback) {
  const frontmatterTitle = frontmatter?.title;
  if (typeof frontmatterTitle === "string" && frontmatterTitle.trim()) return frontmatterTitle.trim();
  const heading = /^#{1,6}\s+(.+?)\s*#*\s*$/m.exec(body);
  if (heading && heading[1].trim()) return heading[1].trim();
  return fallback;
}
function countWords(markdown) {
  const text = stripMarkdown(markdown);
  const cjk = (text.match(CJK_RE) || []).length;
  const latin = (text.replace(CJK_RE, " ").match(/[A-Za-z0-9][A-Za-z0-9'_-]*/g) || []).length;
  return cjk + latin;
}
function resolveEntryDate(source, options, frontmatter) {
  const parsed = frontmatter ?? source.frontmatter ?? parseFrontmatter(source.content);
  if (parsed) {
    const configured = options.dateField ? parseDateValue(parsed[options.dateField]) : null;
    if (configured) return configured;
    if (options.dateField !== "date") {
      const fallbackField = parseDateValue(parsed.date);
      if (fallbackField) return fallbackField;
    }
  }
  if (source.relativePath) {
    const fromRelative = parseDateFromFileName(source.relativePath, options.dateFormat);
    if (fromRelative) return fromRelative;
  }
  return parseDateFromFileName(source.basename, options.dateFormat);
}
function parseJournalNote(source, options) {
  const frontmatter = source.frontmatter ?? parseFrontmatter(source.content);
  const date = resolveEntryDate(source, options, frontmatter);
  if (!date) return null;
  const { body } = splitFrontmatter(source.content);
  const title = extractTitle(body, frontmatter, source.basename);
  const frontmatterExcerpt = typeof frontmatter.excerpt === "string" ? frontmatter.excerpt.trim() : typeof frontmatter.summary === "string" ? frontmatter.summary.trim() : "";
  const excerpt = stripMarkdown(frontmatterExcerpt) || extractExcerpt(body, DEFAULT_EXCERPT_LENGTH, title);
  const tags = extractTags(body, frontmatter);
  const favorite = isTruthyFlag(frontmatter.favorite) || isTruthyFlag(frontmatter.starred) || isTruthyFlag(frontmatter.star);
  const cover = extractCover(body, frontmatter);
  const wordCount = countWords(body);
  const searchText = [title, excerpt, body, tags.join(" ")].join("\n").toLowerCase();
  return {
    path: source.path,
    basename: source.basename,
    date,
    title,
    excerpt,
    tags,
    favorite,
    cover,
    wordCount,
    mtime: source.mtime,
    searchText
  };
}
function compareEntries(a, b) {
  return a.path.localeCompare(b.path);
}
var JournalIndex = class {
  constructor() {
    __publicField(this, "byDate", /* @__PURE__ */ new Map());
    __publicField(this, "byPath", /* @__PURE__ */ new Map());
    __publicField(this, "listeners", /* @__PURE__ */ new Set());
  }
  clear() {
    this.byDate.clear();
    this.byPath.clear();
  }
  replaceAll(entries) {
    this.clear();
    for (const entry of entries) this.insert(entry);
    this.notify();
  }
  rebuild(sources, options) {
    const entries = [];
    let skipped = 0;
    for (const source of sources) {
      const entry = parseJournalNote(source, options);
      if (entry) entries.push(entry);
      else skipped += 1;
    }
    this.replaceAll(entries);
    return { indexed: entries.length, skipped };
  }
  upsert(entry) {
    this.removeFromDate(this.byPath.get(entry.path));
    this.insert(entry);
    this.notify();
  }
  removePath(path) {
    const existing = this.byPath.get(path);
    if (!existing) return false;
    this.removeFromDate(existing);
    this.byPath.delete(path);
    this.notify();
    return true;
  }
  removeFromDate(entry) {
    if (!entry) return;
    const list = this.byDate.get(entry.date);
    if (!list) return;
    const next = list.filter((item) => item.path !== entry.path);
    if (next.length > 0) this.byDate.set(entry.date, next);
    else this.byDate.delete(entry.date);
  }
  insert(entry) {
    this.byPath.set(entry.path, entry);
    const list = this.byDate.get(entry.date) ?? [];
    const next = [...list.filter((item) => item.path !== entry.path), entry].sort(compareEntries);
    this.byDate.set(entry.date, next);
  }
  getByDate(date) {
    return [...this.byDate.get(date) ?? []];
  }
  getPrimary(date) {
    return this.byDate.get(date)?.[0] ?? null;
  }
  getByPath(path) {
    return this.byPath.get(path) ?? null;
  }
  all() {
    return [...this.byPath.values()].sort(
      (a, b) => b.date.localeCompare(a.date) || compareEntries(a, b)
    );
  }
  dates() {
    return [...this.byDate.keys()].sort();
  }
  count() {
    return this.byPath.size;
  }
  onDidChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  notify() {
    for (const listener of [...this.listeners]) listener();
  }
};

// src/i18n.ts
var ZH = {
  "plugin.name": "A Timeline",
  "ribbon.tooltip": "A Timeline\uFF1A\u6253\u5F00\u65E5\u5386",
  "view.calendar": "\u65E5\u5386",
  "view.timeline": "\u65F6\u95F4\u7EBF",
  "cmd.openCalendar": "\u6253\u5F00\u65E5\u5386",
  "cmd.openTimeline": "\u6253\u5F00\u65F6\u95F4\u7EBF",
  "cmd.recordMoodToday": "\u8BB0\u5F55\u4ECA\u5929\u7684\u5FC3\u60C5",
  "cmd.createTodayNote": "\u521B\u5EFA\u6216\u6253\u5F00\u4ECA\u5929\u7684\u65E5\u8BB0",
  "cal.prev": "\u4E0A\u4E2A\u6708",
  "cal.next": "\u4E0B\u4E2A\u6708",
  "cal.today": "\u4ECA\u5929",
  "cal.timeline": "\u65F6\u95F4\u7EBF",
  "cal.moodTooltip": "\u8BB0\u5F55\u5FC3\u60C5",
  "cal.editMoodTooltip": "\u7F16\u8F91\u5FC3\u60C5",
  "cal.onThisDay": "\u5F80\u5E74\u4ECA\u65E5",
  "cal.createTitle": "\u521B\u5EFA\u65E5\u8BB0",
  "cal.createDesc": "{date} \u8FD8\u6CA1\u6709\u65E5\u8BB0\uFF0C\u8981\u6309\u6A21\u677F\u521B\u5EFA\u4E00\u7BC7\u5417\uFF1F",
  "cal.createConfirm": "\u521B\u5EFA",
  "cal.cancel": "\u53D6\u6D88",
  "timeline.title": "\u65F6\u95F4\u7EBF",
  "timeline.searchPlaceholder": "\u641C\u7D22\u6807\u9898\u3001\u6B63\u6587\u6216\u6807\u7B7E\u2026",
  "timeline.from": "\u5F00\u59CB\u65E5\u671F",
  "timeline.to": "\u7ED3\u675F\u65E5\u671F",
  "timeline.tagAll": "\u5168\u90E8\u6807\u7B7E",
  "timeline.favoriteOnly": "\u53EA\u770B\u6536\u85CF",
  "timeline.coverAll": "\u5168\u90E8\u5C01\u9762",
  "timeline.coverWith": "\u6709\u5C01\u9762",
  "timeline.coverWithout": "\u65E0\u5C01\u9762",
  "timeline.clear": "\u6E05\u9664\u7B5B\u9009",
  "timeline.count": "\u5171 {count} \u6761\u8BB0\u5F55",
  "timeline.loadMore": "\u52A0\u8F7D\u66F4\u591A\uFF08\u8FD8\u6709 {count} \u6761\uFF09",
  "timeline.empty": "\u6CA1\u6709\u5339\u914D\u7684\u8BB0\u5F55",
  "timeline.emptyHint": "\u8C03\u6574\u7B5B\u9009\u6761\u4EF6\uFF0C\u6216\u8005\u53BB\u65E5\u5386\u8BB0\u5F55\u4E00\u7BC7\u65B0\u7684\u65E5\u8BB0\u3002",
  "timeline.recordMood": "\u8BB0\u5F55\u4ECA\u65E5\u5FC3\u60C5",
  "timeline.streak": "\u8FDE\u7EED\u8BB0\u5F55 {days} \u5929",
  "timeline.words": "{count} \u5B57",
  "timeline.favoriteMark": "\u5DF2\u6536\u85CF",
  "timeline.openEntry": "\u6253\u5F00\u65E5\u8BB0",
  "mood.awful": "\u5F88\u7CDF",
  "mood.bad": "\u4E0D\u597D",
  "mood.neutral": "\u4E00\u822C",
  "mood.good": "\u4E0D\u9519",
  "mood.great": "\u5F88\u68D2",
  "mood.title": "\u8BB0\u5F55 {date} \u7684\u5FC3\u60C5",
  "mood.labelsPlaceholder": "\u5FC3\u60C5\u6807\u7B7E\uFF0C\u7528\u9017\u53F7\u5206\u9694\uFF08\u53EF\u9009\uFF09",
  "mood.notePlaceholder": "\u5199\u70B9\u5907\u6CE8\uFF08\u53EF\u9009\uFF09",
  "mood.save": "\u4FDD\u5B58",
  "mood.remove": "\u5220\u9664\u8BB0\u5F55",
  "mood.cancel": "\u53D6\u6D88",
  "mood.saved": "\u5DF2\u4FDD\u5B58 {date} \u7684\u5FC3\u60C5",
  "mood.removed": "\u5DF2\u5220\u9664 {date} \u7684\u5FC3\u60C5\u8BB0\u5F55",
  "mood.pickFirst": "\u8BF7\u5148\u9009\u62E9\u4E00\u79CD\u5FC3\u60C5",
  "notice.noteCreated": "\u5DF2\u521B\u5EFA\u65E5\u8BB0\uFF1A{path}",
  "notice.createFailed": "\u521B\u5EFA\u65E5\u8BB0\u5931\u8D25\uFF1A{error}",
  "notice.noMoodRecords": "\u8FD8\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5FC3\u60C5\u8BB0\u5F55",
  "notice.exported": "\u5DF2\u5BFC\u51FA\uFF1A{file}",
  "settings.general": "\u5E38\u89C4",
  "settings.language": "\u754C\u9762\u8BED\u8A00",
  "settings.languageDesc": "\u63D2\u4EF6\u754C\u9762\u3001\u63D0\u793A\u548C\u65E5\u671F\u663E\u793A\u4F7F\u7528\u7684\u8BED\u8A00\u3002\u9ED8\u8BA4\u8DDF\u968F\u7CFB\u7EDF\u3002",
  "settings.languageAuto": "\u8DDF\u968F\u7CFB\u7EDF",
  "settings.weekStart": "\u6BCF\u5468\u8D77\u59CB\u65E5",
  "settings.weekStartDesc": "\u65E5\u5386\u6BCF\u5468\u4ECE\u661F\u671F\u51E0\u5F00\u59CB\u3002",
  "settings.weekStartMonday": "\u5468\u4E00",
  "settings.weekStartSunday": "\u5468\u65E5",
  "settings.journal": "\u65E5\u8BB0",
  "settings.dailyFolder": "\u65E5\u8BB0\u76EE\u5F55",
  "settings.dailyFolderDesc": "\u626B\u63CF\u8FD9\u4E2A\u76EE\u5F55\u4E0B\u7684 Markdown \u7B14\u8BB0\u4F5C\u4E3A\u65E5\u8BB0\u3002\u7559\u7A7A\u8868\u793A\u6574\u4E2A\u7B14\u8BB0\u5E93\u3002",
  "settings.dateFormat": "\u65E5\u671F\u683C\u5F0F",
  "settings.dateFormatDesc": "\u7528\u4E8E\u4ECE\u6587\u4EF6\u540D\u8BC6\u522B\u65E5\u671F\uFF0C\u540C\u65F6\u4E5F\u662F\u65B0\u5EFA\u65E5\u8BB0\u7684\u8DEF\u5F84\u683C\u5F0F\u3002\u4F8B\u5982 YYYY-MM-DD \u6216 YYYY/MM/YYYY-MM-DD\u3002",
  "settings.dateField": "Frontmatter \u65E5\u671F\u5B57\u6BB5",
  "settings.dateFieldDesc": "\u4F18\u5148\u8BFB\u53D6\u8BE5 frontmatter \u5B57\u6BB5\u4F5C\u4E3A\u65E5\u671F\uFF1B\u8BFB\u53D6\u4E0D\u5230\u65F6\u518D\u5C1D\u8BD5 date \u5B57\u6BB5\u548C\u6587\u4EF6\u540D\u3002\u9ED8\u8BA4 date\u3002",
  "settings.templatePath": "\u65E5\u8BB0\u6A21\u677F",
  "settings.templatePathDesc": "\u65B0\u5EFA\u65E5\u8BB0\u65F6\u4F7F\u7528\u7684\u6A21\u677F\u6587\u4EF6\uFF08\u7B14\u8BB0\u5E93\u5185\u8DEF\u5F84\uFF09\u3002\u652F\u6301 {{date}} \u548C {{title}} \u5360\u4F4D\u7B26\u3002\u7559\u7A7A\u5219\u4F7F\u7528\u5185\u7F6E\u6A21\u677F\u3002",
  "settings.confirmCreate": "\u521B\u5EFA\u524D\u786E\u8BA4",
  "settings.confirmCreateDesc": "\u70B9\u51FB\u6CA1\u6709\u65E5\u8BB0\u7684\u65E5\u671F\u65F6\uFF0C\u5148\u5F39\u7A97\u786E\u8BA4\u518D\u521B\u5EFA\u3002",
  "settings.calendar": "\u65E5\u5386",
  "settings.showCalendarMood": "\u663E\u793A\u65E5\u5386\u5FC3\u60C5\u6807\u8BB0",
  "settings.showCalendarMoodDesc": "\u5728\u65E5\u671F\u683C\u663E\u793A\u5FC3\u60C5\u989C\u8272\u6807\u8BB0\uFF1B\u5173\u95ED\u540E\u4E0D\u4F1A\u5220\u9664\u5FC3\u60C5\u8BB0\u5F55\u3002",
  "settings.moodMarkerStyle": "\u65E5\u5386\u5FC3\u60C5\u6837\u5F0F",
  "settings.moodMarkerStyleDesc": "\u8272\u70B9\u653E\u5728\u65E5\u671F\u683C\u89D2\u843D\uFF0C\u8272\u6761\u8D34\u5728\u5E95\u90E8\u3002",
  "settings.moodMarkerDot": "\u8272\u70B9",
  "settings.moodMarkerBar": "\u8272\u6761",
  "settings.showNoteCountBadge": "\u663E\u793A\u540C\u65E5\u8BB0\u5F55\u89D2\u6807",
  "settings.showNoteCountBadgeDesc": "\u540C\u4E00\u5929\u6709\u591A\u7BC7\u65E5\u8BB0\u65F6\u663E\u793A\u989D\u5916\u7BC7\u6570\u3002",
  "settings.showOnThisDay": "\u663E\u793A\u5F80\u5E74\u4ECA\u65E5",
  "settings.showOnThisDayDesc": "\u5728\u65E5\u5386\u4E0B\u65B9\u5217\u51FA\u5F80\u5E74\u540C\u4E00\u5929\u7684\u65E5\u8BB0\u6458\u8981\u3002",
  "settings.timeline": "\u65F6\u95F4\u7EBF",
  "settings.showExcerpt": "\u663E\u793A\u65E5\u8BB0\u6458\u8981",
  "settings.showExcerptDesc": "\u5728\u65E5\u5386\u683C\u5B50\u548C\u65F6\u95F4\u7EBF\u5361\u7247\u4E2D\u663E\u793A\u6458\u8981\u6216\u6807\u9898\u3002",
  "settings.showCover": "\u663E\u793A\u5C01\u9762\u56FE\u7247",
  "settings.showCoverDesc": "\u628A\u65E5\u8BB0\u91CC\u7684\u7B2C\u4E00\u5F20\u56FE\u7247\u4F5C\u4E3A\u65E5\u5386\u683C\u5B50\u80CC\u666F\u548C\u65F6\u95F4\u7EBF\u5361\u7247\u7F29\u7565\u56FE\u3002",
  "settings.pageSize": "\u6BCF\u9875\u6761\u6570",
  "settings.pageSizeDesc": "\u65F6\u95F4\u7EBF\u4E00\u6B21\u52A0\u8F7D\u7684\u65E5\u8BB0\u6570\u91CF\uFF0810-500\uFF09\u3002",
  "settings.data": "\u6570\u636E\u4E0E\u7EF4\u62A4",
  "settings.metadataPath": "\u5FC3\u60C5\u5143\u6570\u636E\u8DEF\u5F84",
  "settings.metadataPathDesc": "\u5FC3\u60C5\u8BB0\u5F55\u4FDD\u5B58\u5230\u7B14\u8BB0\u5E93\u5185\u7684\u8FD9\u4E2A JSON \u6587\u4EF6\u3002\u5207\u6362\u540E\u8BF7\u91CD\u65B0\u52A0\u8F7D\u6216\u624B\u52A8\u8FC1\u79FB\u65E7\u6587\u4EF6\u3002",
  "settings.export": "\u5BFC\u51FA\u5FC3\u60C5\u8BB0\u5F55",
  "settings.exportDesc": "\u628A\u5168\u90E8\u5FC3\u60C5\u8BB0\u5F55\u5BFC\u51FA\u4E3A JSON \u5907\u4EFD\u6216 CSV \u8868\u683C\u3002",
  "settings.exportJson": "\u5BFC\u51FA JSON",
  "settings.exportCsv": "\u5BFC\u51FA CSV",
  "settings.import": "\u5BFC\u5165\u5FC3\u60C5\u5907\u4EFD",
  "settings.importDesc": "\u9009\u62E9\u4E4B\u524D\u5BFC\u51FA\u7684 JSON \u6587\u4EF6\uFF0C\u5408\u5E76\u5230\u5F53\u524D\u8BB0\u5F55\uFF08\u540C\u4E00\u5929\u4FDD\u7559\u66F4\u65B0\u65F6\u95F4\u8F83\u65B0\u7684\u90A3\u6761\uFF09\u3002",
  "settings.importDone": "\u5DF2\u5BFC\u5165 {count} \u6761\u5FC3\u60C5\u8BB0\u5F55",
  "settings.importFailed": "\u5BFC\u5165\u5931\u8D25\uFF1A{error}",
  "settings.stats": "\u5F53\u524D\u5FC3\u60C5\u8BB0\u5F55",
  "settings.statsValue": "\u5171 {count} \u6761 \xB7 \u8FDE\u7EED {streak} \u5929",
  "settings.statsEmpty": "\u8FD8\u6CA1\u6709\u8BB0\u5F55\u4EFB\u4F55\u5FC3\u60C5",
  "cal.monthSummary": "\u672C\u6708 {entries} \u7BC7 \xB7 {moods} \u5929\u5FC3\u60C5",
  "cal.cellAria": "\u6709 {count} \u7BC7\u65E5\u8BB0",
  "cal.moodAria": "\u5FC3\u60C5\uFF1A{mood}",
  "cal.hint": "\u65B9\u5411\u952E\u5207\u6362\u65E5\u671F \xB7 Enter \u6253\u5F00 \xB7 M \u8BB0\u5F55\u5FC3\u60C5",
  "cal.createHint": "\u8BE5\u65E5\u671F\u8FD8\u6CA1\u6709\u65E5\u8BB0\u3002\u521B\u5EFA\u540E\u4F1A\u7ACB\u5373\u6253\u5F00\u65B0\u7B14\u8BB0\u3002",
  "cal.createPath": "\u5C06\u521B\u5EFA\uFF1A",
  "timeline.groupCount": "{count} \u7BC7",
  "timeline.trendTitle": "\u8FD1 7 \u5929\u5FC3\u60C5",
  "timeline.trendAria": "{date}\uFF1A{mood}",
  "timeline.trendNone": "\u672A\u8BB0\u5F55",
  "timeline.clearSearch": "\u6E05\u9664\u641C\u7D22",
  "timeline.listAria": "\u65E5\u8BB0\u65F6\u95F4\u7EBF",
  "timeline.openHint": "\u6253\u5F00\u65E5\u8BB0",
  "mood.presetLabels": "\u5DE5\u4F5C,\u5B66\u4E60,\u8FD0\u52A8,\u5BB6\u5EAD,\u670B\u53CB,\u4F11\u606F,\u5929\u6C14,\u65C5\u884C",
  "settings.intro": "A Timeline \u628A\u65E5\u8BB0\u76EE\u5F55\u91CC\u7684\u6BCF\u65E5\u7B14\u8BB0\u663E\u793A\u4E3A\u53EF\u89C6\u5316\u65E5\u5386\u4E0E\u53EF\u641C\u7D22\u7684\u65F6\u95F4\u7EBF\uFF0C\u5E76\u652F\u6301\u5FC3\u60C5\u8BB0\u5F55\u3002",
  "settings.legend": "\u5FC3\u60C5\u989C\u8272\u56FE\u4F8B",
  "settings.legendDesc": "\u65E5\u5386\u4E0E\u65F6\u95F4\u7EBF\u4F7F\u7528\u8FD9\u4E9B\u989C\u8272\u8868\u793A\u4E94\u7EA7\u5FC3\u60C5\u3002",
  "settings.moodColors": "\u5FC3\u60C5\u989C\u8272",
  "settings.moodColorsDesc": "\u4E94\u7EA7\u5FC3\u60C5\u5404\u81EA\u7684\u989C\u8272\uFF1B\u56FE\u4F8B\u3001\u65E5\u5386\u8272\u70B9 / \u8272\u6761\u3001\u5FC3\u60C5\u5F39\u7A97\u5361\u7247\u5916\u6846\u3001\u65F6\u95F4\u7EBF pill \u90FD\u8DDF\u7740\u8FD9\u91CC\u53D8\u3002",
  "settings.moodColorsReset": "\u6062\u590D\u9ED8\u8BA4\u989C\u8272",
  "settings.moodColorAria": "{mood} \u7684\u989C\u8272",
  "settings.reset": "\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E",
  "settings.resetDesc": "\u628A\u6240\u6709\u8BBE\u7F6E\u9879\u6062\u590D\u4E3A\u521D\u6B21\u5B89\u88C5\u65F6\u7684\u9ED8\u8BA4\u503C\uFF08\u4E0D\u4F1A\u5220\u9664\u65E5\u8BB0\u6216\u5FC3\u60C5\u8BB0\u5F55\uFF09\u3002",
  "settings.resetButton": "\u6062\u590D\u9ED8\u8BA4",
  "settings.resetDone": "\u5DF2\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E",
  "cal.todayTooltip": "\u56DE\u5230\u4ECA\u5929\uFF08{date}\uFF09",
  "timeline.collapse": "\u6298\u53E0\u7B5B\u9009\u533A",
  "timeline.expand": "\u5C55\u5F00\u7B5B\u9009\u533A",
  "timeline.collapsedHint": "\u7B5B\u9009\u5DF2\u6298\u53E0",
  "timeline.timelineAria": "\u65F6\u95F4\u7EBF\u8F68\u9053",
  "timeline.switchToTimeline": "\u5207\u6362\u5230\u65F6\u95F4\u7EBF\u89C6\u56FE",
  "timeline.switchToList": "\u5207\u6362\u5230\u5217\u8868\u89C6\u56FE",
  "timeline.gapDays": "\u95F4\u9694 {days} \u5929",
  "settings.importChoose": "\u9009\u62E9\u5907\u4EFD\u6587\u4EF6\u2026",
  "settings.importNoFile": "\u672A\u9009\u62E9\u6587\u4EF6",
  "cmd.chooseBanner": "\u9009\u62E9\u5185\u7F6E Banner\u2026",
  "banner.title": "\u9009\u62E9\u5185\u7F6E Banner",
  "banner.hint": '\u5185\u7F6E SVG \u6253\u5305\u5728\u63D2\u4EF6\u91CC\uFF0C\u4E0D\u4F1A\u5199\u5165\u4ED3\u5E93\u6587\u4EF6\uFF1B\u4E5F\u53EF\u4EE5\u5728\u7B14\u8BB0\u5C5E\u6027\u91CC\u5199 banner: "![[\u56FE\u7247.svg]]"\u3002',
  "banner.remove": "\u79FB\u9664 banner",
  "banner.close": "\u5173\u95ED",
  "banner.applied": "\u5DF2\u8BBE\u7F6E Banner\uFF1A{name}",
  "banner.removed": "\u5DF2\u79FB\u9664 Banner",
  "banner.failed": "\u8BBE\u7F6E Banner \u5931\u8D25",
  "banner.noActiveNote": "\u6CA1\u6709\u6253\u5F00\u7684\u7B14\u8BB0",
  "banner.none": "\u65E0",
  "banner.builtin.sea": "\u6D77\u8FB9",
  "banner.builtin.sunrise": "\u65E5\u51FA",
  "banner.builtin.mountain": "\u7FA4\u5C71",
  "banner.builtin.forest": "\u68EE\u6797",
  "banner.builtin.starry": "\u661F\u7A7A",
  "banner.builtin.sakura": "\u6A31\u82B1",
  "banner.builtin.clouds": "\u4E91\u6D77",
  "banner.builtin.night": "\u591C\u8272",
  "settings.banner": "Banner",
  "settings.defaultBanner": "\u65B0\u5EFA\u65E5\u8BB0\u9ED8\u8BA4 Banner",
  "settings.defaultBannerDesc": "\u65B0\u5EFA\u65E5\u8BB0\u65F6\u81EA\u52A8\u5199\u5165 frontmatter \u7684\u5185\u7F6E Banner\uFF1B\u9009\u300C\u65E0\u300D\u5219\u4E0D\u5199\uFF0C\u9009\u300C\u968F\u673A\u300D\u5219\u6BCF\u7BC7\u968F\u673A\u6311\u4E00\u5F20\u3002",
  "settings.defaultBannerRandom": "\u968F\u673A\uFF08\u6BCF\u6B21\u65B0\u5EFA\u968F\u673A\u4E00\u5F20\u5185\u7F6E banner\uFF09",
  "settings.bannerGallery": "\u5185\u7F6E Banner \u56FE\u5E93",
  "settings.bannerGalleryDesc": "\u8FD9\u4E9B SVG \u6253\u5305\u5728\u63D2\u4EF6\u5185\uFF08\u4E0D\u5360\u4ED3\u5E93\u6587\u4EF6\uFF09\u3002\u5728\u7B14\u8BB0\u5C5E\u6027\u5199 banner: a-timeline:<id>\uFF0C\u6216\u53F3\u952E\u6587\u4EF6 \u2192 \u9009\u62E9\u5185\u7F6E Banner\u2026",
  "banner.builtin.aurora": "\u6781\u5149",
  "banner.builtin.dusk": "\u66AE\u8272",
  "banner.builtin.desert": "\u6C99\u6F20",
  "banner.builtin.meadow": "\u8349\u539F",
  "banner.builtin.waves": "\u6D77\u6D6A",
  "banner.builtin.autumn": "\u79CB\u53F6",
  "banner.builtin.winter": "\u96EA\u539F",
  "banner.builtin.rain": "\u96E8\u591C",
  "banner.builtin.nebula": "\u661F\u4E91",
  "banner.builtin.peach": "\u871C\u6843",
  "banner.builtin.lavender": "\u85B0\u8863\u8349",
  "banner.builtin.canyon": "\u5CE1\u8C37",
  "banner.builtin.glacier": "\u51B0\u5DDD",
  "banner.builtin.mist": "\u6668\u96FE",
  "banner.builtin.candy": "\u7CD6\u679C",
  "banner.builtin.ink": "\u6C34\u58A8",
  "banner.builtin.bamboo": "\u7AF9\u6797",
  "banner.builtin.cosmos": "\u661F\u8FB0",
  "banner.builtin.rainbow": "\u5F69\u8679",
  "banner.builtin.coral": "\u73CA\u745A",
  "mood.tagsHint": "\u4FDD\u5B58\u540E\u8FD9\u4E9B\u6807\u7B7E\u4F1A\u540C\u6B65\u5199\u5165\u5F53\u5929\u65E5\u8BB0\u7684 tags\uFF08\u79FB\u9664\u6807\u7B7E\u4E5F\u4F1A\u4ECE\u65E5\u8BB0\u91CC\u53BB\u6389\uFF09",
  "moodBoard.show": "\u663E\u793A\u5FC3\u60C5\u770B\u677F",
  "moodBoard.hide": "\u9690\u85CF\u5FC3\u60C5\u770B\u677F",
  "moodBoard.collapse": "\u6536\u8D77\u5FC3\u60C5\u7EDF\u8BA1",
  "moodBoard.expand": "\u5C55\u5F00\u5FC3\u60C5\u7EDF\u8BA1",
  "moodBoard.range": "\u7EDF\u8BA1\u8303\u56F4",
  "moodBoard.label": "\u5FC3\u60C5\u6807\u7B7E",
  "moodBoard.rangeMonth": "\u672C\u6708",
  "moodBoard.range30": "\u8FD1 30 \u5929",
  "moodBoard.range90": "\u8FD1 90 \u5929",
  "moodBoard.rangeYear": "\u672C\u5E74",
  "moodBoard.rangeAll": "\u5168\u90E8",
  "moodBoard.allLabels": "\u5168\u90E8\u6807\u7B7E",
  "moodBoard.days": "\u8BB0\u5F55\u5929\u6570",
  "moodBoard.daysUnit": "\u5929",
  "moodBoard.average": "\u5E73\u5747\u5FC3\u60C5",
  "moodBoard.streak": "\u8FDE\u7EED\u8BB0\u5F55",
  "moodBoard.share": "\u5FC3\u60C5\u5360\u6BD4",
  "moodBoard.rowAria": "{mood}\uFF1A{days} \u5929\uFF0C\u5360 {percent}%",
  "moodBoard.filterHint": "\u70B9\u51FB\u67D0\u4E00\u884C\uFF0C\u5728\u65F6\u95F4\u7EBF\u4E2D\u7B5B\u9009\u8BE5\u5FC3\u60C5",
  "moodBoard.empty": "\u8FD9\u4E2A\u8303\u56F4\u5185\u8FD8\u6CA1\u6709\u5FC3\u60C5\u8BB0\u5F55",
  "moodBoard.emptyHint": "\u6362\u4E2A\u8303\u56F4\u6216\u6807\u7B7E\uFF0C\u6216\u8005\u6309 M \u8BB0\u5F55\u5FC3\u60C5",
  "settings.showMoodBoard": "\u663E\u793A\u5FC3\u60C5\u770B\u677F",
  "settings.showMoodBoardDesc": "\u5728\u65E5\u5386\u4E0B\u65B9\u663E\u793A\u5FC3\u60C5\u7EDF\u8BA1\u770B\u677F\uFF08\u8303\u56F4\u3001\u6807\u7B7E\u3001\u5360\u6BD4\u4E0E\u5206\u5E03\uFF09\uFF1B\u5173\u95ED\u540E\u4E0D\u4F1A\u5220\u9664\u5FC3\u60C5\u8BB0\u5F55\u3002"
};
var EN = {
  "plugin.name": "A Timeline",
  "ribbon.tooltip": "A Timeline: open calendar",
  "view.calendar": "Calendar",
  "view.timeline": "Timeline",
  "cmd.openCalendar": "Open calendar",
  "cmd.openTimeline": "Open timeline",
  "cmd.recordMoodToday": "Record today's mood",
  "cmd.createTodayNote": "Create or open today's daily note",
  "cal.prev": "Previous month",
  "cal.next": "Next month",
  "cal.today": "Today",
  "cal.timeline": "Timeline",
  "cal.moodTooltip": "Record mood",
  "cal.editMoodTooltip": "Edit mood",
  "cal.onThisDay": "On this day",
  "cal.createTitle": "Create daily note",
  "cal.createDesc": "No note exists for {date}. Create one from the template?",
  "cal.createConfirm": "Create",
  "cal.cancel": "Cancel",
  "timeline.title": "Timeline",
  "timeline.searchPlaceholder": "Search title, body or tags\u2026",
  "timeline.from": "From",
  "timeline.to": "To",
  "timeline.tagAll": "All tags",
  "timeline.favoriteOnly": "Favorites only",
  "timeline.coverAll": "Any cover",
  "timeline.coverWith": "With cover",
  "timeline.coverWithout": "Without cover",
  "timeline.clear": "Clear filters",
  "timeline.count": "{count} entries",
  "timeline.loadMore": "Load more ({count} left)",
  "timeline.empty": "No matching entries",
  "timeline.emptyHint": "Adjust the filters or add a new note from the calendar.",
  "timeline.recordMood": "Record today's mood",
  "timeline.streak": "{days}-day streak",
  "timeline.words": "{count} words",
  "timeline.favoriteMark": "Favorite",
  "timeline.openEntry": "Open note",
  "mood.awful": "Awful",
  "mood.bad": "Bad",
  "mood.neutral": "Neutral",
  "mood.good": "Good",
  "mood.great": "Great",
  "mood.title": "Mood for {date}",
  "mood.labelsPlaceholder": "Mood labels, comma separated (optional)",
  "mood.notePlaceholder": "Add a note (optional)",
  "mood.save": "Save",
  "mood.remove": "Remove",
  "mood.cancel": "Cancel",
  "mood.saved": "Saved mood for {date}",
  "mood.removed": "Removed mood for {date}",
  "mood.pickFirst": "Pick a mood first",
  "notice.noteCreated": "Created daily note: {path}",
  "notice.createFailed": "Could not create daily note: {error}",
  "notice.noMoodRecords": "No mood records to export yet",
  "notice.exported": "Exported: {file}",
  "settings.general": "General",
  "settings.language": "Interface language",
  "settings.languageDesc": "Language used by the plugin UI, notices and dates. Defaults to the system language.",
  "settings.languageAuto": "Follow system",
  "settings.weekStart": "Week starts on",
  "settings.weekStartDesc": "First day of the week in the calendar.",
  "settings.weekStartMonday": "Monday",
  "settings.weekStartSunday": "Sunday",
  "settings.journal": "Journal",
  "settings.dailyFolder": "Daily notes folder",
  "settings.dailyFolderDesc": "Markdown notes under this folder are indexed as journal entries. Leave empty for the whole vault.",
  "settings.dateFormat": "Date format",
  "settings.dateFormatDesc": "Used to detect dates in file names and to build paths for new notes. e.g. YYYY-MM-DD or YYYY/MM/YYYY-MM-DD.",
  "settings.dateField": "Frontmatter date field",
  "settings.dateFieldDesc": "Frontmatter field read first; falls back to the date field and the filename. Default: date.",
  "settings.templatePath": "Daily note template",
  "settings.templatePathDesc": "Vault path of the template used for new notes. Supports {{date}} and {{title}}. Empty uses the built-in template.",
  "settings.confirmCreate": "Confirm before creating",
  "settings.confirmCreateDesc": "Ask before creating a diary entry when clicking a date without a note.",
  "settings.calendar": "Calendar",
  "settings.showCalendarMood": "Show mood markers in calendar",
  "settings.showCalendarMoodDesc": "Colored mood marker on each day cell; turning it off keeps the records.",
  "settings.moodMarkerStyle": "Mood marker style",
  "settings.moodMarkerStyleDesc": "A dot in the corner or a bar along the bottom of the cell.",
  "settings.moodMarkerDot": "Dot",
  "settings.moodMarkerBar": "Bar",
  "settings.showNoteCountBadge": "Show multi-note badge",
  "settings.showNoteCountBadgeDesc": "Show how many extra notes exist when a day has more than one.",
  "settings.showOnThisDay": "Show On this day",
  "settings.showOnThisDayDesc": "List entries from the same day in previous years below the calendar.",
  "settings.timeline": "Timeline",
  "settings.showExcerpt": "Show excerpts",
  "settings.showExcerptDesc": "Show a title or excerpt inside calendar cells and timeline cards.",
  "settings.showCover": "Show cover images",
  "settings.showCoverDesc": "Use the first image of a note as the calendar cell background and the timeline thumbnail.",
  "settings.pageSize": "Page size",
  "settings.pageSizeDesc": "Number of entries loaded at once in the timeline (10-500).",
  "settings.data": "Data & maintenance",
  "settings.metadataPath": "Mood metadata path",
  "settings.metadataPathDesc": "JSON file inside the vault that stores mood records. Changing it does not migrate the old file.",
  "settings.export": "Export mood records",
  "settings.exportDesc": "Export all mood records as a JSON backup or a CSV table.",
  "settings.exportJson": "Export JSON",
  "settings.exportCsv": "Export CSV",
  "settings.import": "Import mood backup",
  "settings.importDesc": "Pick a previously exported JSON file to merge into the current records (newer record per day wins).",
  "settings.importDone": "Imported {count} mood records",
  "settings.importFailed": "Import failed: {error}",
  "settings.stats": "Current mood records",
  "settings.statsValue": "{count} records \xB7 {streak}-day streak",
  "settings.statsEmpty": "No mood records yet",
  "cal.monthSummary": "{entries} entries \xB7 {moods} mood days",
  "cal.cellAria": "{count} entries",
  "cal.moodAria": "Mood: {mood}",
  "cal.hint": "Arrows move \xB7 Enter opens \xB7 M records mood",
  "cal.createHint": "There is no note for this date yet. The new note opens right after creation.",
  "cal.createPath": "Will create:",
  "timeline.groupCount": "{count} entries",
  "timeline.trendTitle": "Last 7 days",
  "timeline.trendAria": "{date}: {mood}",
  "timeline.trendNone": "Not recorded",
  "timeline.clearSearch": "Clear search",
  "timeline.listAria": "Journal timeline",
  "timeline.openHint": "Open note",
  "mood.presetLabels": "Work,Study,Exercise,Family,Friends,Rest,Weather,Travel",
  "settings.intro": "A Timeline turns daily notes in your journal folder into a visual calendar and a searchable timeline with mood tracking.",
  "settings.legend": "Mood color legend",
  "settings.legendDesc": "These colors represent the five mood levels in the calendar and timeline.",
  "settings.moodColors": "Mood colors",
  "settings.moodColorsDesc": "Color for each mood level \u2014 used by the legend, calendar dots / bars, the mood modal card outline and timeline pills.",
  "settings.moodColorsReset": "Reset colors",
  "settings.moodColorAria": "Color for {mood}",
  "settings.reset": "Reset to defaults",
  "settings.resetDesc": "Restore every setting to its initial default (notes and mood records are not deleted).",
  "settings.resetButton": "Reset",
  "settings.resetDone": "Settings were reset to defaults",
  "cal.todayTooltip": "Go to today ({date})",
  "timeline.collapse": "Collapse filters",
  "timeline.expand": "Expand filters",
  "timeline.collapsedHint": "Filters hidden",
  "timeline.timelineAria": "Timeline rail",
  "timeline.switchToTimeline": "Switch to timeline view",
  "timeline.switchToList": "Switch to list view",
  "timeline.gapDays": "{days} days apart",
  "settings.importChoose": "Choose backup file\u2026",
  "settings.importNoFile": "No file selected",
  "cmd.chooseBanner": "Choose built-in banner\u2026",
  "banner.title": "Choose a built-in banner",
  "banner.hint": `Built-in SVGs ship inside the plugin (no vault files). You can also write banner: "![[image.svg]]" in a note's properties.`,
  "banner.remove": "Remove banner",
  "banner.close": "Close",
  "banner.applied": "Banner set: {name}",
  "banner.removed": "Banner removed",
  "banner.failed": "Could not update the banner",
  "banner.noActiveNote": "No active note",
  "banner.none": "None",
  "banner.builtin.sea": "Sea",
  "banner.builtin.sunrise": "Sunrise",
  "banner.builtin.mountain": "Mountains",
  "banner.builtin.forest": "Forest",
  "banner.builtin.starry": "Starry sky",
  "banner.builtin.sakura": "Sakura",
  "banner.builtin.clouds": "Clouds",
  "banner.builtin.night": "Night",
  "settings.banner": "Banner",
  "settings.defaultBanner": "Default banner for new notes",
  "settings.defaultBannerDesc": "Built-in banner written into new daily notes' frontmatter. Pick None to skip, or Random to pick a fresh one for each note.",
  "settings.defaultBannerRandom": "Random (a random built-in banner each time)",
  "settings.bannerGallery": "Built-in banner gallery",
  "settings.bannerGalleryDesc": "These SVGs live inside the plugin (no vault files). Write banner: a-timeline:<id> in a note's properties, or right-click a file \u2192 Choose built-in banner\u2026",
  "banner.builtin.aurora": "Aurora",
  "banner.builtin.dusk": "Dusk",
  "banner.builtin.desert": "Desert",
  "banner.builtin.meadow": "Meadow",
  "banner.builtin.waves": "Waves",
  "banner.builtin.autumn": "Autumn",
  "banner.builtin.winter": "Snowfield",
  "banner.builtin.rain": "Rain",
  "banner.builtin.nebula": "Nebula",
  "banner.builtin.peach": "Peach",
  "banner.builtin.lavender": "Lavender",
  "banner.builtin.canyon": "Canyon",
  "banner.builtin.glacier": "Glacier",
  "banner.builtin.mist": "Morning mist",
  "banner.builtin.candy": "Candy",
  "banner.builtin.ink": "Ink wash",
  "banner.builtin.bamboo": "Bamboo",
  "banner.builtin.cosmos": "Cosmos",
  "banner.builtin.rainbow": "Rainbow",
  "banner.builtin.coral": "Coral",
  "mood.tagsHint": "On save these labels are also written into the day's note tags (removing a label removes the tag again).",
  "moodBoard.show": "Show the mood board",
  "moodBoard.hide": "Hide the mood board",
  "moodBoard.collapse": "Collapse mood stats",
  "moodBoard.expand": "Expand mood stats",
  "moodBoard.range": "Range",
  "moodBoard.label": "Mood label",
  "moodBoard.rangeMonth": "This month",
  "moodBoard.range30": "Last 30 days",
  "moodBoard.range90": "Last 90 days",
  "moodBoard.rangeYear": "This year",
  "moodBoard.rangeAll": "All time",
  "moodBoard.allLabels": "All labels",
  "moodBoard.days": "Days logged",
  "moodBoard.daysUnit": "days",
  "moodBoard.average": "Average mood",
  "moodBoard.streak": "Streak",
  "moodBoard.share": "Mood share",
  "moodBoard.rowAria": "{mood}: {days} days, {percent}%",
  "moodBoard.filterHint": "Click a row to filter the timeline by that mood",
  "moodBoard.empty": "No mood records in this range yet",
  "moodBoard.emptyHint": "Try another range or label, or press M to record a mood",
  "settings.showMoodBoard": "Show the mood board",
  "settings.showMoodBoardDesc": "Show the mood stats board (range, labels, share and distribution) below the calendar; turning it off keeps the records."
};
function resolveLanguage(setting, navigatorLanguage) {
  if (setting === "zh" || setting === "en") return setting;
  return (navigatorLanguage || "").toLowerCase().startsWith("zh") ? "zh" : "en";
}
function translate(lang, key, vars) {
  const dictionary = lang === "zh" ? ZH : EN;
  let text = dictionary[key] ?? ZH[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(String(value));
    }
  }
  return text;
}

// src/create-note.ts
var TEMPLATE_TOKEN_RE = /\{\{\s*(date|title)\s*\}\}/g;
function expandTemplate(template, date, title) {
  const dateObject = fromIsoDate(date);
  return template.replace(TEMPLATE_TOKEN_RE, (_match, token) => {
    if (token === "title") return title;
    if (token === "date") return dateObject ? formatDateByPattern(dateObject, "YYYY-MM-DD") : date;
    return _match;
  });
}
function buildDailyNotePath(folder, dateFormat, date) {
  const normalized = normalizeFolder(folder);
  const pattern = dateFormat || "YYYY-MM-DD";
  const relative = `${formatDateByPattern(fromIsoDate(date), pattern)}.md`;
  return normalized ? `${normalized}/${relative}` : relative;
}
function buildDefaultDailyNoteContent(date, banner) {
  const bannerLine = banner ? `banner: ${JSON.stringify(banner)}
` : "";
  return `---
date: ${date}
${bannerLine}---

# ${date}

`;
}
function withDefaultBanner(content, banner) {
  const value = typeof banner === "string" ? banner.trim() : "";
  if (!value) return content;
  if (parseFrontmatter(content).banner) return content;
  return setFrontmatterField(content, "banner", value);
}

// src/mood-export.ts
function moodsToJson(records) {
  return serializeMoodMetadata(records, (/* @__PURE__ */ new Date()).toISOString());
}
function csvEscape(value) {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}
function moodsToCsv(records) {
  const lines = ["date,score,labels,note,recordedAt,updatedAt"];
  for (const date of Object.keys(records).sort()) {
    const record = records[date];
    lines.push(
      [
        date,
        String(record.score),
        record.labels.join("|"),
        record.note ?? "",
        record.recordedAt,
        record.updatedAt
      ].map(csvEscape).join(",")
    );
  }
  return `${lines.join("\n")}
`;
}
function parseMoodImport(text) {
  if (!text || !text.trim()) return { ok: false, error: "empty" };
  try {
    JSON.parse(text);
  } catch {
    return { ok: false, error: "invalid-json" };
  }
  const metadata = parseMoodMetadata(text);
  if (Object.keys(metadata.moods).length === 0) return { ok: false, error: "no-records" };
  return { ok: true, records: metadata.moods };
}

// src/download.ts
function downloadText(filename, text, mime) {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = createEl("a", { cls: "a-tl-download-anchor" });
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
}

// src/views/calendar-view.ts
var import_obsidian3 = require("obsidian");

// src/calendar-grid.ts
function buildMonthGrid(year, month, weekStart, today) {
  const firstIso = `${year}-${pad2(month + 1)}-01`;
  const firstWeekday = weekdayIndex(firstIso);
  const offset = weekStart === "monday" ? (firstWeekday + 6) % 7 : firstWeekday;
  const total = daysInMonth(year, month);
  const cellCount = Math.ceil((offset + total) / 7) * 7;
  const startIso = addDaysIso(firstIso, -offset);
  const monthKey = `${year}-${pad2(month + 1)}`;
  const cells = [];
  for (let i = 0; i < cellCount; i += 1) {
    const date = addDaysIso(startIso, i);
    cells.push({
      date,
      day: Number(date.slice(8, 10)),
      inMonth: date.slice(0, 7) === monthKey,
      isToday: date === today
    });
  }
  return cells;
}
function weekdayHeaders(weekStart, lang) {
  const zh = ["\u65E5", "\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D"];
  const en = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const order = weekStart === "monday" ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
  return order.map((index) => lang === "zh" ? `\u5468${zh[index]}` : en[index]);
}

// src/dropdown.ts
var import_obsidian2 = require("obsidian");
var MAX_WIDTH = 320;
var Dropdown = class {
  constructor(parent, config) {
    __publicField(this, "el");
    __publicField(this, "trigger");
    __publicField(this, "labelEl");
    __publicField(this, "chevronEl");
    __publicField(this, "menu");
    __publicField(this, "sizer");
    __publicField(this, "options", []);
    __publicField(this, "value", "");
    __publicField(this, "isOpen", false);
    __publicField(this, "teardown", []);
    __publicField(this, "onChange");
    __publicField(this, "widthRatio");
    this.onChange = config.onChange;
    this.widthRatio = config.widthRatio;
    this.el = parent.createDiv({ cls: "a-tl-dropdown" + (config.cls ? " " + config.cls : "") });
    this.trigger = this.el.createEl("button", {
      cls: "a-tl-dropdown-trigger",
      attr: { type: "button", "aria-haspopup": "listbox", "aria-expanded": "false" }
    });
    if (config.ariaLabel) this.trigger.setAttribute("aria-label", config.ariaLabel);
    this.labelEl = this.trigger.createSpan({ cls: "a-tl-dropdown-label" });
    this.chevronEl = this.trigger.createSpan({ cls: "a-tl-dropdown-chevron" });
    this.menu = this.trigger.ownerDocument.createElement("div");
    this.menu.className = "a-tl-dropdown-menu";
    this.menu.setAttribute("role", "listbox");
    this.sizer = this.el.createDiv({ cls: "a-tl-dropdown-sizer" });
    this.sizer.setAttribute("aria-hidden", "true");
    this.trigger.addEventListener("click", () => this.isOpen ? this.close() : this.open());
    this.setOptions(config.options, config.value);
  }
  getValue() {
    return this.value;
  }
  getOptions() {
    return [...this.options];
  }
  /** Replace the option list; keeps the current value when it still exists. */
  setOptions(options, value) {
    this.options = [...options];
    const wanted = value ?? this.value;
    const match = this.options.find((option) => option.value === wanted) ?? this.options[0];
    this.value = match ? match.value : "";
    this.renderTrigger();
    this.renderSizer();
    this.applyWidth();
    if (this.isOpen) this.renderMenu();
  }
  /** Select a value (unknown values fall back to the first option). */
  setValue(value, notify = false) {
    const match = this.options.find((option) => option.value === value) ?? this.options[0];
    if (!match) return;
    const changed = match.value !== this.value;
    this.value = match.value;
    this.renderTrigger();
    if (this.isOpen) this.renderMenu();
    if (notify && changed) this.onChange?.(this.value);
  }
  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.renderMenu();
    const doc = this.trigger.ownerDocument;
    doc.body.appendChild(this.menu);
    this.trigger.classList.add("is-open");
    this.trigger.setAttribute("aria-expanded", "true");
    (0, import_obsidian2.setIcon)(this.chevronEl, "chevron-up");
    this.applyWidth();
    this.position();
    if (this.widthRatio === void 0) this.fitToMenu();
    const win = doc.defaultView;
    const onPointerDown = (event) => {
      const target = event.target;
      if (target && (this.menu.contains(target) || this.trigger.contains(target))) return;
      this.close();
    };
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      this.close();
      this.trigger.focus();
    };
    const onReflow = () => this.position();
    doc.addEventListener("pointerdown", onPointerDown, true);
    doc.addEventListener("keydown", onKeyDown, true);
    win?.addEventListener("scroll", onReflow, true);
    win?.addEventListener("resize", onReflow);
    this.teardown = [
      () => doc.removeEventListener("pointerdown", onPointerDown, true),
      () => doc.removeEventListener("keydown", onKeyDown, true),
      () => win?.removeEventListener("scroll", onReflow, true),
      () => win?.removeEventListener("resize", onReflow)
    ];
  }
  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    for (const off of this.teardown) off();
    this.teardown = [];
    this.menu.remove();
    if (this.widthRatio === void 0) this.el.style.width = "";
    else this.applyWidth();
    this.trigger.classList.remove("is-open");
    this.trigger.setAttribute("aria-expanded", "false");
    (0, import_obsidian2.setIcon)(this.chevronEl, "chevron-down");
  }
  /** Remove the trigger and any floating menu (call from the owning view's onClose). */
  destroy() {
    this.close();
    this.el.remove();
  }
  /**
   * Pin the control to `widthRatio` × its natural width. Measured from the unconstrained
   * layout first, so the ratio holds whatever the font / zoom / option labels are.
   */
  applyWidth(retries = 10) {
    if (this.widthRatio === void 0) return;
    this.el.style.width = "";
    const natural = this.el.getBoundingClientRect().width;
    if (!(natural > 0)) {
      if (retries > 0) {
        const win = this.trigger.ownerDocument.defaultView;
        win?.requestAnimationFrame(() => this.applyWidth(retries - 1));
      }
      return;
    }
    const width = Math.max(48, Math.round(natural * this.widthRatio));
    this.el.style.width = `${width}px`;
  }
  renderSizer() {
    this.sizer.empty();
    for (const option of this.options) {
      const row = this.sizer.createDiv({ cls: "a-tl-dropdown-option" });
      const icon = row.createSpan({ cls: "a-tl-dropdown-option-icon" });
      if (option.icon) (0, import_obsidian2.setIcon)(icon, option.icon);
      row.createSpan({ cls: "a-tl-dropdown-option-label", text: option.label });
      if (option.meta) row.createSpan({ cls: "a-tl-dropdown-option-meta", text: option.meta });
      (0, import_obsidian2.setIcon)(row.createSpan({ cls: "a-tl-dropdown-option-check" }), "check");
    }
  }
  renderTrigger() {
    const option = this.options.find((item) => item.value === this.value);
    this.labelEl.textContent = option?.label ?? "";
    this.trigger.title = option?.label ?? "";
    (0, import_obsidian2.setIcon)(this.chevronEl, this.isOpen ? "chevron-up" : "chevron-down");
  }
  renderMenu() {
    this.menu.empty();
    for (const option of this.options) {
      const selected = option.value === this.value;
      const row = this.menu.createEl("button", {
        cls: "a-tl-dropdown-option" + (selected ? " is-selected" : ""),
        attr: {
          type: "button",
          role: "option",
          "data-value": option.value,
          "aria-selected": selected ? "true" : "false"
        }
      });
      const icon = row.createSpan({ cls: "a-tl-dropdown-option-icon" });
      if (option.icon) (0, import_obsidian2.setIcon)(icon, option.icon);
      row.createSpan({ cls: "a-tl-dropdown-option-label", text: option.label });
      if (option.meta && !selected) row.createSpan({ cls: "a-tl-dropdown-option-meta", text: option.meta });
      const check = row.createSpan({ cls: "a-tl-dropdown-option-check" });
      (0, import_obsidian2.setIcon)(check, "check");
      row.title = option.label;
      row.addEventListener("click", () => {
        this.setValue(option.value, true);
        this.close();
      });
    }
  }
  /**
   * A scrollbar inside the menu makes the rows narrower than the trigger; widen the
   * control (and with it the menu) just enough that no row has to be truncated.
   */
  fitToMenu() {
    const overflow = this.menu.scrollWidth - this.menu.clientWidth;
    if (overflow <= 0) return;
    const current = this.el.getBoundingClientRect().width;
    this.el.style.width = `${Math.min(MAX_WIDTH, Math.ceil(current + overflow))}px`;
    this.position();
  }
  /** Width the menu needs so that no row is truncated (0 when it cannot be measured). */
  naturalWidth() {
    const rows = [...this.sizer.querySelectorAll(".a-tl-dropdown-option")];
    const widest = Math.max(0, ...rows.map((row) => row.offsetWidth));
    return widest > 0 ? widest + 10 : 0;
  }
  position() {
    const rect = this.trigger.getBoundingClientRect();
    const win = this.trigger.ownerDocument.defaultView;
    const viewport = win?.innerHeight ?? 800;
    const height = this.menu.offsetHeight;
    const below = viewport - rect.bottom;
    const above = rect.top > height + 8 && below < height + 8;
    const natural = this.widthRatio === void 0 ? 0 : this.naturalWidth();
    const width = Math.max(rect.width, natural);
    const viewportWidth = win?.innerWidth ?? 0;
    const margin = 8;
    let left = rect.left;
    if (viewportWidth > 0 && left + width > viewportWidth - margin) {
      left = Math.max(margin, viewportWidth - margin - width);
    }
    this.menu.style.left = `${Math.round(left)}px`;
    this.menu.style.width = `${Math.round(width)}px`;
    this.menu.style.top = above ? `${Math.round(rect.top - height - 4)}px` : `${Math.round(rect.bottom + 4)}px`;
  }
};

// src/mood-faces.ts
var OPEN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var CLOSE = "</svg>";
var HEAD = '<circle cx="12" cy="12" r="9"/>';
var DOT_EYES = '<path d="M9 10.4h.01M15 10.4h.01"/>';
var FACES = {
  [-2]: HEAD + '<path d="M8.3 9.6l1.9 1.3M15.7 9.6l-1.9 1.3"/><path d="M8 16.2c1.6-2.2 6.4-2.2 8 0"/>',
  [-1]: HEAD + DOT_EYES + '<path d="M8.5 15.9c1.8-1.5 5.2-1.5 7 0"/>',
  [0]: HEAD + DOT_EYES + '<path d="M8.6 15h6.8"/>',
  [1]: HEAD + DOT_EYES + '<path d="M8.5 14.2c1.8 1.5 5.2 1.5 7 0"/>',
  [2]: HEAD + '<path d="M8.2 10.9c.5-1.1 1.9-1.1 2.4 0M13.4 10.9c.5-1.1 1.9-1.1 2.4 0"/><path d="M7.8 13.8c1.2 2.6 7.2 2.6 8.4 0"/>'
};
function moodFaceSvg(score) {
  return OPEN + (FACES[score] ?? FACES[0]) + CLOSE;
}
function renderMoodFace(parent, score, cls = "") {
  const wrap = parent.createSpan(cls ? { cls } : void 0);
  wrap.innerHTML = moodFaceSvg(score);
  return wrap;
}

// src/mood-stats.ts
function moodDistribution(records) {
  const distribution = { "-2": 0, "-1": 0, "0": 0, "1": 0, "2": 0 };
  for (const record of Object.values(records)) {
    distribution[record.score] = (distribution[record.score] ?? 0) + 1;
  }
  return distribution;
}
function averageMood(records) {
  const values = Object.values(records).map((record) => record.score);
  if (values.length === 0) return null;
  const sum = values.reduce((total, value) => total + value, 0);
  return sum / values.length;
}
function computeStreak(records, today) {
  let cursor = today;
  if (!records[cursor]) {
    const yesterday = addDaysIso(today, -1);
    if (!records[yesterday]) return 0;
    cursor = yesterday;
  }
  let streak = 0;
  while (records[cursor]) {
    streak += 1;
    cursor = addDaysIso(cursor, -1);
  }
  return streak;
}
function moodTrend(records, endIso, days = 7) {
  const points = [];
  const count = Math.max(1, Math.floor(days));
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = addDaysIso(endIso, -offset);
    points.push({ date, score: records[date]?.score ?? null });
  }
  return points;
}

// src/mood-board.ts
var MOOD_RANGE_KEYS = ["month", "30d", "90d", "year", "all"];
function isMoodRangeKey(value) {
  return typeof value === "string" && MOOD_RANGE_KEYS.includes(value);
}
function resolveMoodRange(key, context) {
  switch (key) {
    case "month": {
      const last = daysInMonth(context.year, context.month);
      const prefix = `${context.year}-${pad2(context.month + 1)}`;
      return { from: `${prefix}-01`, to: `${prefix}-${pad2(last)}` };
    }
    case "30d":
      return { from: addDaysIso(context.today, -29), to: context.today };
    case "90d":
      return { from: addDaysIso(context.today, -89), to: context.today };
    case "year":
      return { from: `${context.year}-01-01`, to: `${context.year}-12-31` };
    case "all":
      return null;
  }
}
function inMoodRange(date, bounds) {
  if (!bounds) return true;
  return date >= bounds.from && date <= bounds.to;
}
function moodLabelOptions(records, bounds) {
  const counts = /* @__PURE__ */ new Map();
  for (const [date, record] of Object.entries(records)) {
    if (!inMoodRange(date, bounds)) continue;
    for (const raw of record.labels) {
      const key = raw.toLowerCase();
      const existing = counts.get(key);
      if (existing) existing.days += 1;
      else counts.set(key, { label: raw, days: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.days - a.days || a.label.localeCompare(b.label));
}
function filterMoodRecords(records, bounds, label) {
  const wanted = label.trim().toLowerCase();
  const filtered = {};
  for (const [date, record] of Object.entries(records)) {
    if (!inMoodRange(date, bounds)) continue;
    if (wanted && !record.labels.some((item) => item.toLowerCase() === wanted)) continue;
    filtered[date] = record;
  }
  return filtered;
}
function formatMoodAverage(value) {
  if (value === null || !Number.isFinite(value)) return "\u2014";
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return "0.0";
  return (rounded > 0 ? "+" : "-") + Math.abs(rounded).toFixed(1);
}
function averageFaceScore(value) {
  if (value === null || !Number.isFinite(value) || value === 0) return 0;
  const away = value > 0 ? Math.ceil(value) : Math.floor(value);
  return Math.max(-2, Math.min(2, away));
}
function buildMoodBoard(records, options) {
  const bounds = resolveMoodRange(options.range, options);
  const filtered = filterMoodRecords(records, bounds, options.label);
  const distribution = moodDistribution(filtered);
  const days = Object.keys(filtered).length;
  const average = averageMood(filtered);
  const rows = MOOD_OPTIONS.map((option) => {
    const count = distribution[option.score] ?? 0;
    return { score: option.score, count, percent: days > 0 ? Math.round(count / days * 100) : 0 };
  });
  return {
    days,
    average,
    averageText: formatMoodAverage(average),
    averageScore: averageFaceScore(average),
    // the streak always runs up to today, so it is only narrowed by the label, not by the range
    streak: computeStreak(filterMoodRecords(records, null, options.label), options.today),
    rows,
    maxCount: Math.max(0, ...rows.map((row) => row.count))
  };
}

// src/views/calendar-view.ts
var RANGE_ICONS = {
  month: "calendar",
  "30d": "calendar-days",
  "90d": "calendar-days",
  year: "calendar-range",
  all: "infinity"
};
var RANGE_LABEL_KEYS = {
  month: "moodBoard.rangeMonth",
  "30d": "moodBoard.range30",
  "90d": "moodBoard.range90",
  year: "moodBoard.rangeYear",
  all: "moodBoard.rangeAll"
};
var VIEW_TYPE_CALENDAR = "a-timeline-calendar";
var BOARD_COLLAPSE_STORAGE_KEY = "a-timeline:calendar-mood-board-collapsed";
var _CalendarView = class _CalendarView extends import_obsidian3.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    __publicField(this, "year");
    __publicField(this, "month");
    __publicField(this, "focusDateKey", null);
    __publicField(this, "unsubscribe", null);
    __publicField(this, "boardRange", "month");
    __publicField(this, "boardLabel", "");
    /** Folded stats: the dropdown row stays, the metrics / bars below it are hidden. */
    __publicField(this, "boardCollapsed", false);
    __publicField(this, "boardDropdowns", []);
    __publicField(this, "fitObserver", null);
    __publicField(this, "statusObserver", null);
    __publicField(this, "statusResizeObserver", null);
    __publicField(this, "fitQueued", false);
    const now = /* @__PURE__ */ new Date();
    this.year = now.getFullYear();
    this.month = now.getMonth();
    this.focusDateKey = todayIso(now);
  }
  getViewType() {
    return VIEW_TYPE_CALENDAR;
  }
  getDisplayText() {
    return this.plugin.t("view.calendar");
  }
  getIcon() {
    return "calendar-range";
  }
  async onOpen() {
    this.contentEl.addClass("a-tl-calendar-view");
    this.contentEl.addClass("a-tl-view");
    this.boardCollapsed = this.readBoardCollapsed();
    this.unsubscribe = this.plugin.onDataChange(() => this.render());
    const doc = this.contentEl.ownerDocument;
    if (typeof ResizeObserver !== "undefined") {
      this.fitObserver = new ResizeObserver(() => this.scheduleFit());
      this.fitObserver.observe(this.contentEl);
    }
    const statusBar = doc.querySelector(".status-bar");
    if (statusBar) {
      if (typeof ResizeObserver !== "undefined") {
        this.statusResizeObserver = new ResizeObserver(() => this.scheduleFit());
        this.statusResizeObserver.observe(statusBar);
      }
      if (typeof MutationObserver !== "undefined") {
        this.statusObserver = new MutationObserver(() => this.scheduleFit());
        this.statusObserver.observe(statusBar, {
          childList: true,
          subtree: true,
          attributes: true,
          characterData: true
        });
      }
    }
    this.render();
    void doc.fonts?.ready.then(() => this.fitCalendar());
  }
  readBoardCollapsed() {
    try {
      return window.localStorage.getItem(BOARD_COLLAPSE_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }
  writeBoardCollapsed() {
    try {
      window.localStorage.setItem(BOARD_COLLAPSE_STORAGE_KEY, this.boardCollapsed ? "1" : "0");
    } catch {
    }
  }
  /** Run `fitCalendar()` once after the current task, however many things asked for it. */
  scheduleFit() {
    if (this.fitQueued) return;
    this.fitQueued = true;
    void Promise.resolve().then(() => {
      this.fitQueued = false;
      this.fitCalendar();
    });
  }
  async onClose() {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.fitObserver?.disconnect();
    this.fitObserver = null;
    this.statusObserver?.disconnect();
    this.statusObserver = null;
    this.statusResizeObserver?.disconnect();
    this.statusResizeObserver = null;
    this.destroyBoardDropdowns();
  }
  destroyBoardDropdowns() {
    for (const dropdown of this.boardDropdowns) dropdown.destroy();
    this.boardDropdowns = [];
  }
  goMonth(delta) {
    const next = shiftMonth(this.year, this.month, delta);
    this.year = next.year;
    this.month = next.month;
    this.focusDateKey = `${this.year}-${pad2(this.month + 1)}-01`;
    this.render();
  }
  goToday() {
    const now = /* @__PURE__ */ new Date();
    this.year = now.getFullYear();
    this.month = now.getMonth();
    this.focusDateKey = todayIso(now);
    this.render();
    const todayCell = this.contentEl.querySelector(
      '[data-date="' + this.focusDateKey + '"]'
    );
    if (todayCell) {
      todayCell.addClass("is-today-pulse");
      window.setTimeout(() => todayCell.removeClass("is-today-pulse"), 900);
    }
  }
  goToDate(date) {
    this.year = Number(date.slice(0, 4));
    this.month = Number(date.slice(5, 7)) - 1;
    this.focusDateKey = date;
    this.render();
  }
  focusDate(date) {
    this.goToDate(date);
    const target = this.contentEl.querySelector('[data-date="' + date + '"]');
    target?.focus();
  }
  render() {
    const root = this.contentEl;
    this.destroyBoardDropdowns();
    root.empty();
    const lang = this.plugin.language;
    const settings = this.plugin.settings;
    const today = todayIso();
    this.renderHeader(root, lang);
    this.renderSummary(root);
    const weekdays = root.createDiv({ cls: "a-tl-cal-weekdays" });
    for (const label of weekdayHeaders(settings.weekStart, lang)) {
      weekdays.createDiv({ cls: "a-tl-cal-weekday", text: label });
    }
    const monthKey = `${this.year}-${pad2(this.month + 1)}`;
    const cells = buildMonthGrid(this.year, this.month, settings.weekStart, today);
    let tabbableDate = this.focusDateKey && this.focusDateKey.slice(0, 7) === monthKey ? this.focusDateKey : null;
    if (!tabbableDate) {
      tabbableDate = today.slice(0, 7) === monthKey ? today : cells.find((cell) => cell.inMonth)?.date ?? null;
    }
    const grid = root.createDiv({ cls: "a-tl-cal-grid" });
    grid.setAttribute("role", "grid");
    grid.setAttribute("aria-label", formatMonthTitle(this.year, this.month, lang));
    for (const cell of cells) {
      grid.appendChild(this.renderCell(cell, lang, tabbableDate));
    }
    root.createDiv({ cls: "a-tl-cal-hint", text: this.plugin.t("cal.hint") });
    this.renderMoodBoard(root, today);
    this.renderOnThisDay(root, today, lang);
    this.fitCalendar();
  }
  /**
   * Shrink the week rows until the calendar and the mood board fit the view without
   * scrolling. Measured from the real layout (window / sidebar size, interface font, number
   * of weeks), so it keeps working when any of those change; the "On this day" section may
   * stay below the fold. A hidden view has no layout: the resize observer refits it once shown.
   */
  fitCalendar() {
    const root = this.contentEl;
    const grid = root.querySelector(".a-tl-cal-grid");
    const board = root.querySelector(".a-tl-mood-board");
    if (!grid || !board || !this.plugin.settings.showMoodBoard) {
      root.style.removeProperty("--a-tl-cal-cell-h");
      return;
    }
    const view = root.ownerDocument.defaultView;
    if (!view || !(root.clientHeight > 0)) return;
    const weeks = Math.max(1, Math.ceil(grid.children.length / 7));
    const setCell = (value) => {
      if (value >= _CalendarView.MAX_CELL) root.style.removeProperty("--a-tl-cal-cell-h");
      else root.style.setProperty("--a-tl-cal-cell-h", value + "px");
    };
    const statusBar = view.document.querySelector(".status-bar");
    let statusTop = Number.POSITIVE_INFINITY;
    if (statusBar) {
      statusTop = statusBar.getBoundingClientRect().top;
      for (const el of statusBar.querySelectorAll("*")) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.top < statusTop) statusTop = rect.top;
      }
    }
    const paddingBottom = Number.parseFloat(view.getComputedStyle(root).paddingBottom) || 0;
    const overflow = () => {
      const shift = root.scrollTop - root.getBoundingClientRect().top;
      const limit = Math.min(root.clientHeight - paddingBottom, statusTop + shift);
      return board.getBoundingClientRect().bottom + shift - limit;
    };
    setCell(_CalendarView.MAX_CELL);
    let over = overflow();
    if (!(over > 0)) return;
    let cell = _CalendarView.MAX_CELL;
    for (let step = 0; step < 6 && over > 0.5; step += 1) {
      cell = Math.max(_CalendarView.MIN_CELL, cell - Math.ceil(over / weeks));
      setCell(cell);
      over = overflow();
      if (cell <= _CalendarView.MIN_CELL) break;
    }
  }
  renderHeader(root, lang) {
    const toolbar = root.createDiv({ cls: "a-tl-cal-toolbar" });
    const nav = toolbar.createDiv({ cls: "a-tl-cal-nav" });
    const prev = nav.createEl("button", {
      cls: "a-tl-icon-btn a-tl-cal-prev",
      attr: { type: "button", "aria-label": this.plugin.t("cal.prev") }
    });
    (0, import_obsidian3.setIcon)(prev, "chevron-left");
    prev.addEventListener("click", () => this.goMonth(-1));
    nav.createDiv({ cls: "a-tl-cal-title", text: formatMonthTitle(this.year, this.month, lang) });
    const next = nav.createEl("button", {
      cls: "a-tl-icon-btn a-tl-cal-next",
      attr: { type: "button", "aria-label": this.plugin.t("cal.next") }
    });
    (0, import_obsidian3.setIcon)(next, "chevron-right");
    next.addEventListener("click", () => this.goMonth(1));
    const actions = toolbar.createDiv({ cls: "a-tl-cal-actions" });
    const todayTooltip = this.plugin.t("cal.todayTooltip", {
      date: formatIsoForDisplay(todayIso(), lang)
    });
    const todayBtn = actions.createEl("button", {
      cls: "a-tl-icon-btn a-tl-today-btn",
      attr: { type: "button", "aria-label": todayTooltip, title: todayTooltip }
    });
    (0, import_obsidian3.setIcon)(todayBtn, "calendar-check");
    todayBtn.addEventListener("click", () => this.goToday());
    const boardLabel = this.plugin.t(this.plugin.settings.showMoodBoard ? "moodBoard.hide" : "moodBoard.show");
    const boardBtn = actions.createEl("button", {
      cls: "a-tl-icon-btn a-tl-mood-board-btn" + (this.plugin.settings.showMoodBoard ? " is-active" : ""),
      attr: {
        type: "button",
        "aria-label": boardLabel,
        title: boardLabel,
        "aria-pressed": this.plugin.settings.showMoodBoard ? "true" : "false"
      }
    });
    (0, import_obsidian3.setIcon)(boardBtn, "chart-column");
    boardBtn.addEventListener("click", () => {
      void this.plugin.saveSettings({ showMoodBoard: !this.plugin.settings.showMoodBoard });
    });
    const timelineLabel = this.plugin.t("cal.timeline");
    const timelineBtn = actions.createEl("button", {
      cls: "a-tl-icon-btn a-tl-open-timeline-btn",
      attr: { type: "button", "aria-label": timelineLabel, title: timelineLabel }
    });
    (0, import_obsidian3.setIcon)(timelineBtn, "list");
    timelineBtn.addEventListener("click", () => void this.plugin.openTimeline());
  }
  renderSummary(root) {
    const monthKey = `${this.year}-${pad2(this.month + 1)}`;
    let entries = 0;
    for (const date of this.plugin.index.dates()) {
      if (date.startsWith(monthKey)) entries += this.plugin.index.getByDate(date).length;
    }
    let moodDays = 0;
    for (const date of Object.keys(this.plugin.moods.exportRecords())) {
      if (date.startsWith(monthKey)) moodDays += 1;
    }
    const summary = root.createDiv({ cls: "a-tl-cal-summary" });
    summary.createSpan({
      cls: "a-tl-cal-month-count",
      text: this.plugin.t("cal.monthSummary", { entries, moods: moodDays })
    });
    const legend = summary.createDiv({ cls: "a-tl-cal-legend" });
    for (const option of MOOD_OPTIONS) {
      const label = this.plugin.t(option.labelKey);
      const item = legend.createSpan({
        cls: "a-tl-cal-legend-item",
        attr: { "aria-label": label, title: label }
      });
      const dot = item.createSpan({ cls: "a-tl-legend-dot" });
      dot.setCssStyles({ backgroundColor: moodColor(option.score, this.plugin.settings.moodColors) });
    }
  }
  handleCellKeydown(event, cell) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!cell.inMonth) this.goToDate(cell.date);
      else void this.plugin.handleDateClick(cell.date);
      return;
    }
    if (event.key === "m" || event.key === "M") {
      event.preventDefault();
      this.plugin.openMoodModal(cell.date);
      return;
    }
    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      const delta2 = event.key === "PageUp" ? -1 : 1;
      const next = shiftMonth(this.year, this.month, delta2);
      this.year = next.year;
      this.month = next.month;
      this.focusDateKey = `${this.year}-${pad2(this.month + 1)}-01`;
      this.render();
      const target = this.contentEl.querySelector(
        '[data-date="' + this.focusDateKey + '"]'
      );
      target?.focus();
      return;
    }
    let delta = 0;
    if (event.key === "ArrowLeft") delta = -1;
    else if (event.key === "ArrowRight") delta = 1;
    else if (event.key === "ArrowUp") delta = -7;
    else if (event.key === "ArrowDown") delta = 7;
    else return;
    event.preventDefault();
    this.focusDate(addDaysIso(cell.date, delta));
  }
  renderCell(cell, lang, tabbableDate) {
    const settings = this.plugin.settings;
    const entries = this.plugin.index.getByDate(cell.date);
    const mood = this.plugin.moods.getRecord(cell.date);
    const el = createDiv({ cls: "a-tl-cal-cell" });
    if (!cell.inMonth) el.addClass("is-outside");
    if (cell.isToday) el.addClass("is-today");
    if (entries.length > 0) el.addClass("has-entry");
    if (mood) el.addClass("has-mood");
    if (cell.inMonth && isWeekend(cell.date)) el.addClass("is-weekend");
    const primary = entries[0];
    if (settings.showCover && primary?.cover) {
      const url = this.plugin.resolveCoverUrl(primary);
      if (url) {
        el.addClass("has-cover");
        el.setCssStyles({ backgroundImage: 'url("' + url.replace(/"/g, "%22") + '")' });
      }
    }
    el.createDiv({ cls: "a-tl-cal-day", text: String(cell.day) });
    if (mood && settings.showCalendarMood) {
      const moodLabel = this.plugin.t("cal.moodTooltip") + ": " + this.plugin.moodLabel(mood.score);
      if (settings.moodMarkerStyle === "bar") {
        const bar = el.createDiv({ cls: "a-tl-cal-mood-bar" });
        bar.setCssStyles({ backgroundColor: moodColor(mood.score, settings.moodColors) });
        bar.setAttribute("aria-label", moodLabel);
      } else {
        const dot = el.createDiv({ cls: "a-tl-cal-mood-dot" });
        dot.setCssStyles({ backgroundColor: moodColor(mood.score, settings.moodColors) });
        dot.setAttribute("aria-label", moodLabel);
      }
    }
    if (entries.length > 1 && settings.showNoteCountBadge) {
      el.createDiv({ cls: "a-tl-cal-count", text: "+" + String(entries.length - 1) });
    }
    if (primary && settings.showExcerpt) {
      el.createDiv({ cls: "a-tl-cal-entry-title", text: primary.title });
    }
    const moodBtn = el.createEl("button", {
      cls: "a-tl-cal-mood-btn",
      attr: {
        type: "button",
        "aria-label": mood ? this.plugin.t("cal.editMoodTooltip") : this.plugin.t("cal.moodTooltip")
      }
    });
    (0, import_obsidian3.setIcon)(moodBtn, mood ? "pencil" : "plus");
    moodBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      this.plugin.openMoodModal(cell.date);
    });
    const separator = lang === "zh" ? "\uFF0C" : ", ";
    const ariaParts = [formatIsoForDisplay(cell.date, lang)];
    if (cell.isToday) ariaParts.push(this.plugin.t("cal.today"));
    if (entries.length > 0) ariaParts.push(this.plugin.t("cal.cellAria", { count: entries.length }));
    if (mood) ariaParts.push(this.plugin.t("cal.moodAria", { mood: this.plugin.moodLabel(mood.score) }));
    el.setAttribute("aria-label", ariaParts.join(separator));
    el.setAttribute("role", "gridcell");
    el.setAttribute("data-date", cell.date);
    el.setAttribute("tabindex", cell.date === tabbableDate ? "0" : "-1");
    el.addEventListener("click", () => {
      if (!cell.inMonth) {
        this.goToDate(cell.date);
        return;
      }
      this.focusDateKey = cell.date;
      void this.plugin.handleDateClick(cell.date);
    });
    el.addEventListener("keydown", (event) => this.handleCellKeydown(event, cell));
    return el;
  }
  /**
   * Mood stats board under the calendar: range + label dropdowns, three metrics,
   * a five-segment share bar and one row per mood level. Every colour comes from
   * `settings.moodColors`, so changing the mood colours repaints the board.
   */
  renderMoodBoard(root, today) {
    const settings = this.plugin.settings;
    if (!settings.showMoodBoard) return;
    const t = (key, vars) => this.plugin.t(key, vars);
    const records = this.plugin.moods.exportRecords();
    const colors = settings.moodColors;
    const section = root.createDiv({ cls: "a-tl-mood-board" + (this.boardCollapsed ? " is-collapsed" : "") });
    const bounds = resolveMoodRange(this.boardRange, { today, year: this.year, month: this.month });
    const labelOptions = moodLabelOptions(records, bounds);
    if (this.boardLabel && !labelOptions.some((item) => item.label.toLowerCase() === this.boardLabel.toLowerCase())) {
      this.boardLabel = "";
    }
    const allDays = Object.keys(filterMoodRecords(records, bounds, "")).length;
    const controls = section.createDiv({ cls: "a-tl-board-controls" });
    this.boardDropdowns.push(
      new Dropdown(controls, {
        ariaLabel: t("moodBoard.range"),
        value: this.boardRange,
        options: MOOD_RANGE_KEYS.map((key) => ({
          value: key,
          label: t(RANGE_LABEL_KEYS[key]),
          icon: RANGE_ICONS[key]
        })),
        onChange: (value) => {
          if (!isMoodRangeKey(value) || value === this.boardRange) return;
          this.boardRange = value;
          this.render();
        }
      })
    );
    this.boardDropdowns.push(
      new Dropdown(controls, {
        ariaLabel: t("moodBoard.label"),
        value: this.boardLabel,
        options: [
          { value: "", label: t("moodBoard.allLabels"), icon: "tags", meta: String(allDays) },
          ...labelOptions.map((item) => ({
            value: item.label,
            label: "#" + item.label,
            icon: "hash",
            meta: String(item.days)
          }))
        ],
        onChange: (value) => {
          if (value === this.boardLabel) return;
          this.boardLabel = value;
          this.render();
        }
      })
    );
    const collapseLabel = t(this.boardCollapsed ? "moodBoard.expand" : "moodBoard.collapse");
    const collapseBtn = controls.createEl("button", {
      cls: "a-tl-icon-btn a-tl-board-collapse",
      attr: {
        type: "button",
        "aria-label": collapseLabel,
        title: collapseLabel,
        "aria-expanded": this.boardCollapsed ? "false" : "true"
      }
    });
    (0, import_obsidian3.setIcon)(collapseBtn, this.boardCollapsed ? "chevron-down" : "chevron-up");
    collapseBtn.addEventListener("click", () => {
      this.boardCollapsed = !this.boardCollapsed;
      this.writeBoardCollapsed();
      this.render();
    });
    const board = buildMoodBoard(records, {
      range: this.boardRange,
      label: this.boardLabel,
      today,
      year: this.year,
      month: this.month
    });
    const body = section.createDiv({ cls: "a-tl-board-body" });
    if (board.days === 0) {
      const empty = body.createDiv({ cls: "a-tl-board-empty" });
      const icon = empty.createDiv({ cls: "a-tl-board-empty-icon" });
      (0, import_obsidian3.setIcon)(icon, "chart-column");
      empty.createDiv({ cls: "a-tl-board-empty-title", text: t("moodBoard.empty") });
      empty.createDiv({ cls: "a-tl-board-empty-hint", text: t("moodBoard.emptyHint") });
      return;
    }
    const metrics = body.createDiv({ cls: "a-tl-board-metrics" });
    const metric = (labelKey) => {
      const card = metrics.createDiv({ cls: "a-tl-board-metric" });
      card.createDiv({ cls: "a-tl-board-metric-label", text: t(labelKey) });
      return card.createDiv({ cls: "a-tl-board-metric-value" });
    };
    const unit = t("moodBoard.daysUnit");
    const daysValue = metric("moodBoard.days");
    daysValue.createSpan({ text: String(board.days) });
    daysValue.createSpan({ cls: "a-tl-board-metric-unit", text: unit });
    const averageValue = metric("moodBoard.average");
    renderMoodFace(averageValue, board.averageScore, "a-tl-board-face").setCssStyles({
      color: moodColor(board.averageScore, colors)
    });
    averageValue.createSpan({ text: board.averageText });
    const streakValue = metric("moodBoard.streak");
    streakValue.createSpan({ text: String(board.streak) });
    streakValue.createSpan({ cls: "a-tl-board-metric-unit", text: unit });
    const share = body.createDiv({ cls: "a-tl-board-share" });
    share.setAttribute("aria-label", t("moodBoard.share"));
    for (const row of board.rows) {
      if (row.count === 0) continue;
      const segment = share.createDiv({ cls: "a-tl-board-share-seg" });
      segment.setCssStyles({ flexGrow: String(row.count), backgroundColor: moodColor(row.score, colors) });
      segment.title = t("moodBoard.rowAria", {
        mood: this.plugin.moodLabel(row.score),
        days: row.count,
        percent: row.percent
      });
    }
    const rows = body.createDiv({ cls: "a-tl-board-rows" });
    for (const row of board.rows) {
      const option = moodOption(row.score);
      const color = moodColor(row.score, colors);
      const label = t("moodBoard.rowAria", {
        mood: t(option.labelKey),
        days: row.count,
        percent: row.percent
      });
      const item = rows.createEl("button", {
        cls: "a-tl-board-row",
        attr: { type: "button", "aria-label": label, title: label }
      });
      renderMoodFace(item, row.score, "a-tl-board-face").setCssStyles({ color });
      item.createSpan({ cls: "a-tl-board-name", text: t(option.labelKey) });
      const track = item.createDiv({ cls: "a-tl-board-track" });
      const fill = track.createDiv({ cls: "a-tl-board-fill" });
      fill.setCssStyles({
        width: (board.maxCount > 0 ? row.count / board.maxCount * 100 : 0).toFixed(2) + "%",
        backgroundColor: color
      });
      item.createSpan({ cls: "a-tl-board-days", text: row.count + " " + unit });
      item.createSpan({ cls: "a-tl-board-percent", text: row.percent + "%" });
      item.addEventListener("click", () => {
        void this.plugin.openTimelineFilteredByMood(row.score);
      });
    }
    const hint = body.createDiv({ cls: "a-tl-board-hint" });
    const hintIcon = hint.createSpan({ cls: "a-tl-board-hint-icon" });
    (0, import_obsidian3.setIcon)(hintIcon, "mouse-pointer-click");
    hint.createSpan({ text: t("moodBoard.filterHint") });
  }
  renderOnThisDay(root, today, lang) {
    if (!this.plugin.settings.showOnThisDay) return;
    const monthDay = today.slice(5);
    const currentYear = Number(today.slice(0, 4));
    const matches = [];
    for (const date of this.plugin.index.dates()) {
      if (date.slice(5) !== monthDay) continue;
      if (Number(date.slice(0, 4)) >= currentYear) continue;
      for (const entry of this.plugin.index.getByDate(date)) matches.push({ date, entry });
    }
    if (matches.length === 0) return;
    matches.sort((a, b) => b.date.localeCompare(a.date));
    const section = root.createDiv({ cls: "a-tl-on-this-day" });
    const heading = section.createDiv({ cls: "a-tl-section-title" });
    const headingIcon = heading.createSpan({ cls: "a-tl-section-icon" });
    (0, import_obsidian3.setIcon)(headingIcon, "history");
    heading.createSpan({ text: this.plugin.t("cal.onThisDay") });
    for (const { date, entry } of matches.slice(0, 6)) {
      const row = section.createDiv({ cls: "a-tl-on-this-day-row" });
      row.setAttribute("tabindex", "0");
      row.setAttribute("role", "link");
      row.createSpan({ cls: "a-tl-on-this-day-year", text: String(date.slice(0, 4)) });
      const body = row.createDiv({ cls: "a-tl-on-this-day-body" });
      body.createDiv({ cls: "a-tl-on-this-day-title", text: entry.title });
      if (entry.excerpt) body.createDiv({ cls: "a-tl-on-this-day-text", text: entry.excerpt });
      const arrow = row.createSpan({ cls: "a-tl-on-this-day-arrow" });
      (0, import_obsidian3.setIcon)(arrow, "chevron-right");
      const open = () => void this.plugin.openEntry(entry);
      row.addEventListener("click", open);
      row.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      });
    }
  }
};
/** Smallest week-row height the calendar may shrink to while the mood board is shown. */
__publicField(_CalendarView, "MIN_CELL", 48);
__publicField(_CalendarView, "MAX_CELL", 72);
var CalendarView = _CalendarView;
function isWeekend(iso) {
  const day = weekdayIndex(iso);
  return day === 0 || day === 6;
}

// src/views/timeline-view.ts
var import_obsidian4 = require("obsidian");

// src/timeline-filters.ts
var EMPTY_FILTERS = {
  query: "",
  from: "",
  to: "",
  moods: [],
  favoriteOnly: false,
  tag: "",
  cover: "any"
};
function normalizeFilters(input) {
  const raw = input ?? {};
  const moods = Array.isArray(raw.moods) ? [...new Set(raw.moods.filter((value) => isMoodScore(value)))] : [];
  const cover = raw.cover === "with" || raw.cover === "without" || raw.cover === "any" ? raw.cover : "any";
  return {
    query: typeof raw.query === "string" ? raw.query : "",
    from: typeof raw.from === "string" && isValidIsoDate(raw.from) ? raw.from : "",
    to: typeof raw.to === "string" && isValidIsoDate(raw.to) ? raw.to : "",
    moods,
    favoriteOnly: raw.favoriteOnly === true,
    tag: typeof raw.tag === "string" ? raw.tag : "",
    cover
  };
}
function hasActiveFilters(filters) {
  return filters.query.trim() !== "" || filters.from !== "" || filters.to !== "" || filters.moods.length > 0 || filters.favoriteOnly || filters.tag !== "" || filters.cover !== "any";
}
function searchTokens(query) {
  return query.toLowerCase().split(/\s+/).map((token) => token.trim()).filter(Boolean);
}
function filterEntries(entries, filters, getMood) {
  const normalized = normalizeFilters(filters);
  const tokens = searchTokens(normalized.query);
  const tagFilter = normalized.tag.trim().toLowerCase();
  return entries.filter((entry) => {
    if (normalized.from && entry.date < normalized.from) return false;
    if (normalized.to && entry.date > normalized.to) return false;
    if (normalized.favoriteOnly && !entry.favorite) return false;
    if (tagFilter) {
      if (!entry.tags.some((tag) => tag.toLowerCase() === tagFilter)) return false;
    }
    if (normalized.cover === "with" && !entry.cover) return false;
    if (normalized.cover === "without" && entry.cover) return false;
    if (normalized.moods.length > 0) {
      const mood = getMood(entry.date);
      if (!mood || !normalized.moods.includes(mood.score)) return false;
    }
    for (const token of tokens) {
      if (token.startsWith("#")) {
        const wanted = token.slice(1);
        if (!wanted) continue;
        if (!entry.tags.some((tag) => tag.toLowerCase() === wanted)) return false;
      } else if (!entry.searchText.includes(token)) {
        return false;
      }
    }
    return true;
  });
}
function groupEntriesByMonth(entries, lang) {
  const groups = /* @__PURE__ */ new Map();
  for (const entry of entries) {
    const key = entry.date.slice(0, 7);
    const list = groups.get(key) ?? [];
    list.push(entry);
    groups.set(key, list);
  }
  return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([key, list]) => ({
    key,
    label: formatMonthTitle(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, lang),
    entries: [...list].sort(
      (a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path)
    )
  }));
}
function availableTags(entries) {
  const counts = /* @__PURE__ */ new Map();
  for (const entry of entries) {
    for (const tag of entry.tags) {
      const key = tag.toLowerCase();
      const existing = counts.get(key);
      if (existing) existing.count += 1;
      else counts.set(key, { label: tag, count: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)).map((item) => item.label);
}

// src/rail-curve.ts
var RAIL_CURVE_MAX_SHIFT = 40;
function railNodeShift(wordCount, maxWords, side) {
  const ratio = maxWords > 0 ? Math.min(1, Math.max(0, wordCount / maxWords)) : 0;
  const amplitude = RAIL_CURVE_MAX_SHIFT * (0.2 + 0.8 * Math.sqrt(ratio));
  const shift = Math.round(amplitude);
  return side === "is-right" ? shift : -shift;
}
function curvePointAt(points, y) {
  if (points.length === 0) return { x: 0, y };
  const last = points[points.length - 1];
  if (y <= points[0].y) return { x: points[0].x, y };
  if (y >= last.y) return { x: last.x, y };
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    if (y <= p2.y) {
      const t = p2.y === p1.y ? 0 : (y - p1.y) / (p2.y - p1.y);
      const s = t * t * (3 - 2 * t);
      return { x: p1.x + (p2.x - p1.x) * s, y };
    }
  }
  return { x: last.x, y };
}
function buildSmoothPath(points) {
  if (points.length === 0) return "";
  const first = points[0];
  if (points.length === 1) return "M " + first.x.toFixed(1) + " " + first.y.toFixed(1);
  let d = "M " + first.x.toFixed(1) + " " + first.y.toFixed(1);
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const dy = Math.max(1, (p2.y - p1.y) / 3);
    d += " C " + p1.x.toFixed(1) + " " + (p1.y + dy).toFixed(1) + " " + p2.x.toFixed(1) + " " + (p2.y - dy).toFixed(1) + " " + p2.x.toFixed(1) + " " + p2.y.toFixed(1);
  }
  return d;
}

// src/views/timeline-view.ts
var VIEW_TYPE_TIMELINE = "a-timeline-timeline";
var COLLAPSE_STORAGE_KEY = "a-timeline:timeline-topbar-collapsed";
var VIEW_MODE_STORAGE_KEY = "a-timeline:timeline-view-mode";
var TimelineView = class extends import_obsidian4.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    __publicField(this, "filters", { ...EMPTY_FILTERS, moods: [] });
    __publicField(this, "limit", 50);
    __publicField(this, "searchInput", null);
    __publicField(this, "searchClearBtn", null);
    __publicField(this, "fromInput", null);
    __publicField(this, "toInput", null);
    __publicField(this, "tagDropdown", null);
    __publicField(this, "coverDropdown", null);
    __publicField(this, "favoriteBtn", null);
    __publicField(this, "clearBtn", null);
    __publicField(this, "collapseBtn", null);
    __publicField(this, "collapsed", false);
    __publicField(this, "modeBtn", null);
    __publicField(this, "viewMode", "list");
    __publicField(this, "moodButtons", /* @__PURE__ */ new Map());
    __publicField(this, "trendEl", null);
    __publicField(this, "statsEl", null);
    __publicField(this, "listEl", null);
    __publicField(this, "unsubscribe", null);
    __publicField(this, "railCurveFrame", null);
    __publicField(this, "resizeObserver", null);
    __publicField(this, "renderedLanguage", null);
  }
  getViewType() {
    return VIEW_TYPE_TIMELINE;
  }
  getDisplayText() {
    return this.plugin.t("view.timeline");
  }
  getIcon() {
    return "list";
  }
  async onOpen() {
    this.limit = this.plugin.settings.timelinePageSize;
    this.contentEl.addClass("a-tl-timeline-view");
    this.contentEl.addClass("a-tl-view");
    this.collapsed = this.readCollapsedPreference();
    this.viewMode = this.readViewMode();
    this.buildLayout();
    this.renderedLanguage = this.plugin.language;
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.scheduleRailCurve());
      this.resizeObserver.observe(this.contentEl);
    }
    this.unsubscribe = this.plugin.onDataChange(() => this.refresh());
    this.refresh();
  }
  async onClose() {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.tagDropdown?.destroy();
    this.tagDropdown = null;
    this.coverDropdown?.destroy();
    this.coverDropdown = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.railCurveFrame !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this.railCurveFrame);
    }
    this.railCurveFrame = null;
  }
  /** Keep only the entries whose day carries this mood (used by the calendar mood board). */
  filterByMood(score) {
    this.filters = normalizeFilters({ ...this.filters, moods: [score] });
    this.resetLimit();
    this.syncControls();
    this.renderList();
  }
  resetLimit() {
    this.limit = this.plugin.settings.timelinePageSize;
  }
  resetFilters() {
    this.filters = normalizeFilters({ ...EMPTY_FILTERS, moods: [] });
    this.resetLimit();
    this.syncControls();
    this.renderList();
  }
  buildLayout() {
    const root = this.contentEl;
    this.tagDropdown?.destroy();
    this.tagDropdown = null;
    this.coverDropdown?.destroy();
    this.coverDropdown = null;
    root.empty();
    const topbar = root.createDiv({ cls: "a-tl-tl-topbar" });
    const header = topbar.createDiv({ cls: "a-tl-timeline-header" });
    const heading = header.createDiv({ cls: "a-tl-tl-heading" });
    const titleRow = heading.createDiv({ cls: "a-tl-tl-title-row" });
    const titleIcon = titleRow.createSpan({ cls: "a-tl-tl-title-icon" });
    (0, import_obsidian4.setIcon)(titleIcon, "list");
    titleRow.createEl("h2", { cls: "a-tl-timeline-title", text: this.plugin.t("timeline.title") });
    const collapsedHint = header.createDiv({ cls: "a-tl-tl-collapsed-hint" });
    const hintIcon = collapsedHint.createSpan({ cls: "a-tl-btn-icon" });
    (0, import_obsidian4.setIcon)(hintIcon, "list-filter");
    collapsedHint.createSpan({ text: this.plugin.t("timeline.collapsedHint") });
    const actions = header.createDiv({ cls: "a-tl-tl-actions" });
    const recordLabel = this.plugin.t("timeline.recordMood");
    const recordBtn = actions.createEl("button", {
      cls: "a-tl-icon-btn a-tl-record-mood-btn",
      attr: { type: "button", "aria-label": recordLabel, title: recordLabel }
    });
    (0, import_obsidian4.setIcon)(recordBtn, "smile-plus");
    recordBtn.addEventListener("click", () => this.plugin.openMoodModal(todayIso()));
    this.modeBtn = actions.createEl("button", {
      cls: "a-tl-icon-btn a-tl-mode-btn",
      attr: { type: "button" }
    });
    this.modeBtn.addEventListener("click", () => {
      this.setViewMode(this.viewMode === "list" ? "timeline" : "list");
    });
    this.collapseBtn = actions.createEl("button", {
      cls: "a-tl-collapse-btn a-tl-icon-btn",
      attr: { type: "button" }
    });
    this.collapseBtn.addEventListener("click", () => this.setCollapsed(!this.collapsed));
    this.statsEl = topbar.createDiv({ cls: "a-tl-timeline-summary" });
    const collapsible = topbar.createDiv({ cls: "a-tl-tl-collapsible" });
    this.trendEl = collapsible.createDiv({ cls: "a-tl-mood-trend" });
    const filterBox = collapsible.createDiv({ cls: "a-tl-filters" });
    const searchWrap = filterBox.createDiv({ cls: "a-tl-search-wrap" });
    const searchIcon = searchWrap.createSpan({ cls: "a-tl-search-icon" });
    (0, import_obsidian4.setIcon)(searchIcon, "search");
    this.searchInput = searchWrap.createEl("input", {
      cls: "a-tl-search",
      attr: { type: "search", placeholder: this.plugin.t("timeline.searchPlaceholder") }
    });
    this.searchInput.addEventListener("input", () => {
      this.filters = normalizeFilters({ ...this.filters, query: this.searchInput?.value ?? "" });
      this.resetLimit();
      this.renderList();
    });
    this.searchClearBtn = searchWrap.createEl("button", {
      cls: "a-tl-search-clear",
      attr: { type: "button", "aria-label": this.plugin.t("timeline.clearSearch") }
    });
    (0, import_obsidian4.setIcon)(this.searchClearBtn, "x");
    this.searchClearBtn.addEventListener("click", () => {
      this.filters = normalizeFilters({ ...this.filters, query: "" });
      if (this.searchInput) this.searchInput.value = "";
      this.resetLimit();
      this.syncControls();
      this.renderList();
    });
    const dateRow = filterBox.createDiv({ cls: "a-tl-filter-row" });
    const fromField = dateRow.createDiv({ cls: "a-tl-field" });
    const fromIcon = fromField.createSpan({ cls: "a-tl-field-icon" });
    (0, import_obsidian4.setIcon)(fromIcon, "calendar");
    fromField.createSpan({ cls: "a-tl-filter-label", text: this.plugin.t("timeline.from") });
    this.fromInput = fromField.createEl("input", {
      cls: "a-tl-date-input",
      attr: { type: "date", "aria-label": this.plugin.t("timeline.from") }
    });
    this.fromInput.addEventListener("change", () => {
      this.filters = normalizeFilters({ ...this.filters, from: this.fromInput?.value ?? "" });
      this.resetLimit();
      this.renderList();
    });
    const toField = dateRow.createDiv({ cls: "a-tl-field" });
    const toIcon = toField.createSpan({ cls: "a-tl-field-icon" });
    (0, import_obsidian4.setIcon)(toIcon, "calendar");
    toField.createSpan({ cls: "a-tl-filter-label", text: this.plugin.t("timeline.to") });
    this.toInput = toField.createEl("input", {
      cls: "a-tl-date-input",
      attr: { type: "date", "aria-label": this.plugin.t("timeline.to") }
    });
    this.toInput.addEventListener("change", () => {
      this.filters = normalizeFilters({ ...this.filters, to: this.toInput?.value ?? "" });
      this.resetLimit();
      this.renderList();
    });
    this.tagDropdown = new Dropdown(dateRow, {
      ariaLabel: this.plugin.t("timeline.tagAll"),
      options: [{ value: "", label: this.plugin.t("timeline.tagAll"), icon: "tags" }],
      value: this.filters.tag,
      onChange: (value) => {
        this.filters = normalizeFilters({ ...this.filters, tag: value });
        this.resetLimit();
        this.renderList();
      }
    });
    this.coverDropdown = new Dropdown(dateRow, {
      ariaLabel: this.plugin.t("timeline.coverAll"),
      options: [
        { value: "any", label: this.plugin.t("timeline.coverAll"), icon: "layers" },
        { value: "with", label: this.plugin.t("timeline.coverWith"), icon: "image" },
        { value: "without", label: this.plugin.t("timeline.coverWithout"), icon: "image-off" }
      ],
      value: this.filters.cover,
      onChange: (value) => {
        this.filters = normalizeFilters({
          ...this.filters,
          cover: value === "with" || value === "without" ? value : "any"
        });
        this.resetLimit();
        this.renderList();
      }
    });
    const moodRow = filterBox.createDiv({ cls: "a-tl-filter-row a-tl-mood-filter" });
    this.moodButtons.clear();
    for (const option of MOOD_OPTIONS) {
      const btn = moodRow.createEl("button", {
        cls: "a-tl-mood-chip",
        attr: { type: "button" }
      });
      btn.createSpan({ cls: "a-tl-mood-chip-dot" });
      btn.createSpan({ cls: "a-tl-mood-chip-label", text: option.emoji + " " + this.plugin.t(option.labelKey) });
      btn.setCssProps({ "--a-tl-mood-color": moodColor(option.score, this.plugin.settings.moodColors) });
      btn.addEventListener("click", () => {
        const active = this.filters.moods.includes(option.score);
        const moods = active ? this.filters.moods.filter((score) => score !== option.score) : [...this.filters.moods, option.score];
        this.filters = normalizeFilters({ ...this.filters, moods });
        this.resetLimit();
        this.syncControls();
        this.renderList();
      });
      this.moodButtons.set(option.score, btn);
    }
    this.favoriteBtn = moodRow.createEl("button", {
      cls: "a-tl-favorite-toggle",
      attr: { type: "button" }
    });
    const favIcon = this.favoriteBtn.createSpan({ cls: "a-tl-btn-icon" });
    (0, import_obsidian4.setIcon)(favIcon, "star");
    this.favoriteBtn.createSpan({ text: this.plugin.t("timeline.favoriteOnly") });
    this.favoriteBtn.addEventListener("click", () => {
      this.filters = normalizeFilters({ ...this.filters, favoriteOnly: !this.filters.favoriteOnly });
      this.resetLimit();
      this.syncControls();
      this.renderList();
    });
    this.clearBtn = moodRow.createEl("button", {
      cls: "a-tl-clear-btn",
      attr: { type: "button" }
    });
    const clearIcon = this.clearBtn.createSpan({ cls: "a-tl-btn-icon" });
    (0, import_obsidian4.setIcon)(clearIcon, "x");
    this.clearBtn.createSpan({ text: this.plugin.t("timeline.clear") });
    this.clearBtn.addEventListener("click", () => this.resetFilters());
    this.listEl = root.createDiv({ cls: "a-tl-timeline-list" });
    this.listEl.setAttribute("role", "list");
    this.listEl.setAttribute("aria-label", this.plugin.t("timeline.listAria"));
    this.applyCollapsedState();
    this.applyModeState();
  }
  readViewMode() {
    try {
      return window.localStorage.getItem(VIEW_MODE_STORAGE_KEY) === "timeline" ? "timeline" : "list";
    } catch {
      return "list";
    }
  }
  writeViewMode() {
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, this.viewMode);
    } catch {
    }
  }
  setViewMode(mode) {
    if (this.viewMode === mode) return;
    this.viewMode = mode;
    this.writeViewMode();
    this.applyModeState();
    this.renderList();
  }
  applyModeState() {
    this.contentEl.classList.toggle("is-timeline-mode", this.viewMode === "timeline");
    if (!this.modeBtn) return;
    const timelineMode = this.viewMode === "timeline";
    const label = this.plugin.t(timelineMode ? "timeline.switchToList" : "timeline.switchToTimeline");
    this.modeBtn.setAttribute("aria-label", label);
    this.modeBtn.setAttribute("title", label);
    this.modeBtn.setAttribute("aria-pressed", timelineMode ? "true" : "false");
    (0, import_obsidian4.setIcon)(this.modeBtn, timelineMode ? "layout-list" : "git-commit-vertical");
  }
  readCollapsedPreference() {
    try {
      return window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }
  writeCollapsedPreference() {
    try {
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, this.collapsed ? "1" : "0");
    } catch {
    }
  }
  setCollapsed(collapsed) {
    this.collapsed = collapsed;
    this.applyCollapsedState();
    this.writeCollapsedPreference();
  }
  applyCollapsedState() {
    this.contentEl.classList.toggle("is-topbar-collapsed", this.collapsed);
    if (!this.collapseBtn) return;
    const label = this.plugin.t(this.collapsed ? "timeline.expand" : "timeline.collapse");
    this.collapseBtn.setAttribute("aria-label", label);
    this.collapseBtn.setAttribute("title", label);
    this.collapseBtn.setAttribute("aria-expanded", this.collapsed ? "false" : "true");
    (0, import_obsidian4.setIcon)(this.collapseBtn, this.collapsed ? "chevron-down" : "chevron-up");
  }
  /**
   * The filter chips are built once in buildLayout(), so their colours have to be re-applied
   * whenever the mood colours change (otherwise they keep the colour from when the view opened).
   */
  syncMoodColors() {
    const colors = this.plugin.settings.moodColors;
    for (const [score, btn] of this.moodButtons) {
      const color = moodColor(score, colors);
      btn.setCssProps({ "--a-tl-mood-color": color });
      const dot = btn.querySelector(".a-tl-mood-chip-dot");
      if (dot) dot.setCssStyles({ backgroundColor: color });
    }
  }
  refresh() {
    if (this.renderedLanguage !== this.plugin.language) {
      this.buildLayout();
      this.renderedLanguage = this.plugin.language;
    }
    this.syncMoodColors();
    this.fillTagOptions();
    this.syncControls();
    this.renderTrend();
    this.renderList();
  }
  updateChrome() {
    const active = hasActiveFilters(this.filters);
    if (this.clearBtn) this.clearBtn.classList.toggle("is-hidden", !active);
    if (this.searchClearBtn) this.searchClearBtn.classList.toggle("is-hidden", this.filters.query.length === 0);
  }
  syncControls() {
    if (this.searchInput) this.searchInput.value = this.filters.query;
    if (this.fromInput) this.fromInput.value = this.filters.from;
    if (this.toInput) this.toInput.value = this.filters.to;
    this.coverDropdown?.setValue(this.filters.cover);
    if (this.favoriteBtn) this.favoriteBtn.classList.toggle("is-active", this.filters.favoriteOnly);
    for (const [score, btn] of this.moodButtons) {
      btn.classList.toggle("is-active", this.filters.moods.includes(score));
    }
    if (this.tagDropdown) {
      const wanted = this.filters.tag.toLowerCase();
      const match = this.tagDropdown.getOptions().find((option) => option.value.toLowerCase() === wanted);
      this.tagDropdown.setValue(match ? match.value : "");
      if (!match && this.filters.tag) {
        this.filters = { ...this.filters, tag: "" };
      }
    }
  }
  fillTagOptions() {
    const dropdown = this.tagDropdown;
    if (!dropdown) return;
    const current = this.filters.tag;
    const tags = availableTags(this.plugin.index.all());
    dropdown.setOptions([
      { value: "", label: this.plugin.t("timeline.tagAll"), icon: "tags" },
      ...tags.map((tag) => ({ value: tag, label: "#" + tag, icon: "tag" }))
    ]);
    const match = tags.find((tag) => tag.toLowerCase() === current.toLowerCase());
    dropdown.setValue(match ?? "");
    if (current && !match) this.filters = { ...this.filters, tag: "" };
  }
  renderTrend() {
    const el = this.trendEl;
    if (!el) return;
    const lang = this.plugin.language;
    const today = todayIso();
    const points = moodTrend(this.plugin.moods.exportRecords(), today, 7);
    const noneLabel = this.plugin.t("timeline.trendNone");
    el.empty();
    el.createDiv({ cls: "a-tl-trend-label", text: this.plugin.t("timeline.trendTitle") });
    const days = el.createDiv({ cls: "a-tl-trend-days" });
    for (const point of points) {
      const mood = this.plugin.moods.getRecord(point.date);
      const moodText = mood ? this.plugin.moodLabel(mood.score) : noneLabel;
      const day = days.createEl("button", {
        cls: "a-tl-trend-day",
        attr: {
          type: "button",
          "aria-label": this.plugin.t("timeline.trendAria", { date: point.date, mood: moodText }),
          title: this.plugin.t("timeline.trendAria", { date: point.date, mood: moodText })
        }
      });
      if (point.date === today) day.addClass("is-today");
      if (mood) {
        day.addClass("has-mood");
        day.setCssProps({ "--a-tl-mood-color": moodColor(mood.score, this.plugin.settings.moodColors) });
      }
      day.createSpan({ cls: "a-tl-trend-weekday", text: weekdayName(point.date, "en") });
      day.createSpan({ cls: "a-tl-trend-dot", text: mood ? moodOption(mood.score).emoji : "" });
      day.addEventListener("click", () => this.plugin.openMoodModal(point.date));
    }
  }
  renderList() {
    const list = this.listEl;
    if (!list) return;
    this.updateChrome();
    const lang = this.plugin.language;
    const all = this.plugin.index.all();
    const filtered = filterEntries(all, this.filters, (date) => this.plugin.moods.getRecord(date));
    this.renderStats(filtered.length, all.length);
    list.empty();
    if (filtered.length === 0) {
      const active = hasActiveFilters(this.filters);
      const empty = list.createDiv({ cls: "a-tl-empty" });
      const iconWrap = empty.createDiv({ cls: "a-tl-empty-icon" });
      (0, import_obsidian4.setIcon)(iconWrap, active ? "search-x" : "notebook-pen");
      empty.createDiv({ cls: "a-tl-empty-title", text: this.plugin.t("timeline.empty") });
      empty.createDiv({ cls: "a-tl-empty-hint", text: this.plugin.t("timeline.emptyHint") });
      const action = empty.createEl("button", {
        cls: "a-tl-empty-action a-tl-btn a-tl-btn-ghost",
        text: active ? this.plugin.t("timeline.clear") : this.plugin.t("timeline.recordMood"),
        attr: { type: "button" }
      });
      action.addEventListener("click", () => {
        if (active) this.resetFilters();
        else this.plugin.openMoodModal(todayIso());
      });
      return;
    }
    const visible = filtered.slice(0, this.limit);
    const groups = groupEntriesByMonth(visible, lang);
    const today = todayIso();
    if (this.viewMode === "timeline") {
      this.renderRailList(list, groups, today);
    } else {
      for (const group of groups) {
        const section = list.createDiv({ cls: "a-tl-group" });
        const groupHeader = section.createDiv({ cls: "a-tl-group-header" });
        groupHeader.createDiv({ cls: "a-tl-group-title", text: group.label });
        groupHeader.createDiv({
          cls: "a-tl-group-count",
          text: this.plugin.t("timeline.groupCount", { count: group.entries.length })
        });
        for (const entry of group.entries) section.appendChild(this.renderCard(entry, today));
      }
    }
    if (filtered.length > visible.length) {
      const more = list.createEl("button", {
        cls: "a-tl-load-more",
        text: this.plugin.t("timeline.loadMore", { count: filtered.length - visible.length }),
        attr: { type: "button" }
      });
      more.addEventListener("click", () => {
        this.limit += this.plugin.settings.timelinePageSize;
        this.renderList();
      });
    }
  }
  scheduleRailCurve() {
    if (typeof requestAnimationFrame !== "function") {
      this.drawRailCurve();
      return;
    }
    if (this.railCurveFrame !== null) cancelAnimationFrame(this.railCurveFrame);
    this.railCurveFrame = requestAnimationFrame(() => {
      this.railCurveFrame = null;
      this.drawRailCurve();
    });
  }
  drawRailCurve() {
    const rail = this.listEl?.querySelector(".a-tl-timeline-rail");
    if (!rail) return;
    const railRect = rail.getBoundingClientRect();
    const width = rail.clientWidth || railRect.width;
    const height = railRect.height;
    if (!width || !height) return;
    const nodes = rail.querySelectorAll(".a-tl-rail-node");
    if (nodes.length === 0) return;
    const nodePoints = [];
    nodes.forEach((el) => {
      const r = el.getBoundingClientRect();
      nodePoints.push({
        x: r.left - railRect.left + r.width / 2,
        y: r.top - railRect.top + r.height / 2
      });
    });
    const curvePoints = [
      { x: nodePoints[0].x, y: 0 },
      ...nodePoints,
      { x: nodePoints[nodePoints.length - 1].x, y: height }
    ];
    const d = buildSmoothPath(curvePoints);
    if (!d) return;
    let svg2 = rail.querySelector(".a-tl-rail-curve");
    if (!svg2) {
      svg2 = rail.createSvg("svg", "a-tl-rail-curve");
      svg2.setAttribute("aria-hidden", "true");
      rail.insertBefore(svg2, rail.firstChild);
    }
    svg2.setAttribute("width", String(width));
    svg2.setAttribute("height", String(height));
    svg2.setAttribute("viewBox", "0 0 " + width + " " + height);
    let path = svg2.querySelector("path");
    if (!path) {
      path = svg2.createSvg("path");
      svg2.appendChild(path);
    }
    path.setAttribute("d", d);
    const labels = rail.querySelectorAll(".a-tl-rail-month-label, .a-tl-rail-gap-label");
    labels.forEach((label) => label.setCssProps({ "--a-tl-label-shift": "" }));
    labels.forEach((label) => {
      const r = label.getBoundingClientRect();
      const y = r.top - railRect.top + r.height / 2;
      const layoutCenter = r.left - railRect.left + r.width / 2;
      const shift = curvePointAt(curvePoints, y).x - layoutCenter;
      label.setCssProps({ "--a-tl-label-shift": shift.toFixed(1) + "px" });
    });
  }
  renderRailList(list, groups, today) {
    const rail = list.createDiv({ cls: "a-tl-timeline-rail" });
    rail.setAttribute("aria-label", this.plugin.t("timeline.timelineAria"));
    const maxWords = Math.max(1, ...groups.flatMap((group) => group.entries.map((entry) => entry.wordCount)));
    for (const group of groups) {
      const section = rail.createDiv({ cls: "a-tl-rail-group" });
      const monthRow = section.createDiv({ cls: "a-tl-rail-month" });
      const monthLabel = monthRow.createDiv({ cls: "a-tl-rail-month-label" });
      const monthDot = monthLabel.createSpan({ cls: "a-tl-rail-month-dot" });
      (0, import_obsidian4.setIcon)(monthDot, "calendar-range");
      monthLabel.createSpan({ text: group.label });
      monthLabel.createSpan({
        cls: "a-tl-group-count",
        text: this.plugin.t("timeline.groupCount", { count: group.entries.length })
      });
      group.entries.forEach((entry, index) => {
        if (index > 0) {
          const gap = daysBetween(group.entries[index - 1].date, entry.date);
          if (gap >= 2) {
            const gapRow = section.createDiv({ cls: "a-tl-rail-gap" });
            const gapLabel = gapRow.createSpan({ cls: "a-tl-rail-gap-label" });
            gapLabel.createSpan({ cls: "a-tl-rail-gap-dot" });
            gapLabel.createSpan({ text: this.plugin.t("timeline.gapDays", { days: gap }) });
          }
        }
        section.appendChild(
          this.renderRailItem(entry, today, index % 2 === 0 ? "is-right" : "is-left", maxWords)
        );
      });
    }
    this.scheduleRailCurve();
  }
  renderRailItem(entry, today, side, maxWords) {
    const lang = this.plugin.language;
    const item = createDiv({ cls: "a-tl-rail-item " + side });
    item.setAttribute("role", "listitem");
    item.setAttribute("data-date", entry.date);
    if (entry.date === today) item.addClass("is-today");
    const axis = item.createDiv({ cls: "a-tl-rail-axis" });
    const node = axis.createSpan({ cls: "a-tl-rail-node" });
    node.setCssProps({ "--a-tl-node-shift": railNodeShift(entry.wordCount, maxWords, side) + "px" });
    const mood = this.plugin.moods.getRecord(entry.date);
    if (mood) {
      node.addClass("has-mood");
      node.setCssProps({ "--a-tl-mood-color": moodColor(mood.score, this.plugin.settings.moodColors) });
    }
    const content = item.createDiv({ cls: "a-tl-rail-content" });
    const head = content.createDiv({ cls: "a-tl-rail-head" });
    head.createSpan({ cls: "a-tl-rail-date", text: formatIsoForDisplay(entry.date, lang) });
    head.createSpan({ cls: "a-tl-rail-weekday", text: weekdayName(entry.date, lang) });
    const relative = relativeDayLabel(entry.date, today, lang);
    if (relative) head.createSpan({ cls: "a-tl-rail-relative", text: relative });
    const card = this.renderCard(entry, today);
    card.addClass("a-tl-card--rail");
    content.appendChild(card);
    return item;
  }
  renderStats(filteredCount, totalCount) {
    if (!this.statsEl) return;
    this.statsEl.empty();
    const count = hasActiveFilters(this.filters) ? filteredCount : totalCount;
    this.statsEl.createSpan({ cls: "a-tl-count", text: this.plugin.t("timeline.count", { count }) });
    const streak = computeStreak(this.plugin.moods.exportRecords(), todayIso());
    if (streak > 0) {
      this.statsEl.createSpan({ cls: "a-tl-streak", text: this.plugin.t("timeline.streak", { days: streak }) });
    }
  }
  renderCard(entry, today) {
    const settings = this.plugin.settings;
    const lang = this.plugin.language;
    const card = createDiv({ cls: "a-tl-card" });
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "link");
    card.setAttribute("aria-label", entry.title + " \u2014 " + this.plugin.t("timeline.openHint"));
    const dateCol = card.createDiv({ cls: "a-tl-card-date" });
    dateCol.createDiv({ cls: "a-tl-card-day", text: String(Number(entry.date.slice(8, 10))) });
    dateCol.createDiv({ cls: "a-tl-card-weekday", text: weekdayName(entry.date, lang) });
    const relative = relativeDayLabel(entry.date, today, lang);
    if (relative) dateCol.createDiv({ cls: "a-tl-card-relative", text: relative });
    const body = card.createDiv({ cls: "a-tl-card-body" });
    const titleRow = body.createDiv({ cls: "a-tl-card-title-row" });
    titleRow.createDiv({ cls: "a-tl-card-title", text: entry.title });
    if (entry.favorite) {
      const star = titleRow.createSpan({
        cls: "a-tl-card-fav",
        attr: { "aria-label": this.plugin.t("timeline.favoriteMark") }
      });
      (0, import_obsidian4.setIcon)(star, "star");
    }
    if (settings.showExcerpt && entry.excerpt) {
      body.createDiv({ cls: "a-tl-card-excerpt", text: entry.excerpt });
    }
    const meta = body.createDiv({ cls: "a-tl-card-meta" });
    const mood = this.plugin.moods.getRecord(entry.date);
    if (mood) {
      const option = moodOption(mood.score);
      const pill = meta.createSpan({ cls: "a-tl-mood-pill" });
      pill.setCssProps({ "--a-tl-mood-color": moodColor(mood.score, this.plugin.settings.moodColors) });
      const dot = pill.createSpan({ cls: "a-tl-mood-dot" });
      dot.setCssStyles({ backgroundColor: moodColor(mood.score, this.plugin.settings.moodColors) });
      pill.createSpan({ text: option.emoji + " " + this.plugin.t(option.labelKey) });
    }
    for (const tag of entry.tags) {
      meta.createSpan({ cls: "a-tl-tag", text: "#" + tag });
    }
    meta.createSpan({ cls: "a-tl-words", text: this.plugin.t("timeline.words", { count: entry.wordCount }) });
    if (settings.showCover && entry.cover) {
      const url = this.plugin.resolveCoverUrl(entry);
      if (url) {
        const coverWrap = card.createDiv({ cls: "a-tl-card-cover-wrap" });
        const img = coverWrap.createEl("img", {
          cls: "a-tl-card-cover",
          attr: { src: url, alt: "", loading: "lazy" }
        });
        img.loading = "lazy";
      }
    }
    const open = () => void this.plugin.openEntry(entry);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
    return card;
  }
};

// src/modals/mood-modal.ts
var import_obsidian5 = require("obsidian");
var MoodModal = class extends import_obsidian5.Modal {
  constructor(app, plugin, date) {
    super(app);
    this.plugin = plugin;
    this.date = date;
    __publicField(this, "selected");
    __publicField(this, "optionButtons", []);
    __publicField(this, "chipButtons", /* @__PURE__ */ new Map());
    __publicField(this, "labelsInput", null);
    __publicField(this, "noteInput", null);
    this.selected = plugin.moods.getScore(date) ?? null;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("a-tl-modal");
    contentEl.addClass("a-tl-mood-modal");
    const lang = this.plugin.language;
    const formatted = formatIsoForDisplay(this.date, lang);
    const existing = this.plugin.moods.getRecord(this.date);
    const header = contentEl.createDiv({ cls: "a-tl-modal-header" });
    header.createEl("h3", { text: this.plugin.t("mood.title", { date: formatted }) });
    header.createDiv({ cls: "a-tl-modal-subtitle", text: this.date });
    const options = contentEl.createDiv({ cls: "a-tl-mood-options" });
    for (const option of MOOD_OPTIONS) {
      const selected = this.selected === option.score;
      const btn = options.createEl("button", {
        cls: "a-tl-mood-option",
        attr: { type: "button", "aria-pressed": selected ? "true" : "false", title: this.plugin.t(option.labelKey) }
      });
      btn.setCssProps({ "--a-tl-mood-color": moodColor(option.score, this.plugin.settings.moodColors) });
      btn.createSpan({ cls: "a-tl-mood-option-emoji", text: option.emoji });
      btn.createSpan({ cls: "a-tl-mood-option-label", text: this.plugin.t(option.labelKey) });
      if (selected) btn.addClass("is-selected");
      btn.addEventListener("click", () => this.select(option.score));
      this.optionButtons.push(btn);
    }
    const presets = this.plugin.t("mood.presetLabels").split(",").map((label) => label.trim()).filter(Boolean);
    const currentLabels = existing ? existing.labels.map((label) => label.toLowerCase()) : [];
    const presetWrap = contentEl.createDiv({ cls: "a-tl-label-chips" });
    for (const preset of presets) {
      const active = currentLabels.includes(preset.toLowerCase());
      const chip = presetWrap.createEl("button", {
        cls: "a-tl-label-chip",
        text: preset,
        attr: { type: "button", "aria-pressed": active ? "true" : "false" }
      });
      if (active) chip.addClass("is-selected");
      chip.addEventListener("click", () => this.togglePresetLabel(preset));
      this.chipButtons.set(preset.toLowerCase(), chip);
    }
    this.labelsInput = contentEl.createEl("input", {
      cls: "a-tl-modal-input",
      attr: { type: "text", placeholder: this.plugin.t("mood.labelsPlaceholder") }
    });
    this.labelsInput.value = existing ? existing.labels.join(", ") : "";
    this.labelsInput.addEventListener("input", () => this.syncChipsFromInput());
    contentEl.createDiv({ cls: "a-tl-mood-tags-hint", text: this.plugin.t("mood.tagsHint") });
    this.noteInput = contentEl.createEl("textarea", {
      cls: "a-tl-modal-textarea",
      attr: { placeholder: this.plugin.t("mood.notePlaceholder"), rows: "3" }
    });
    this.noteInput.value = existing?.note ?? "";
    const footer = contentEl.createDiv({ cls: "a-tl-modal-footer" });
    if (existing) {
      const remove = footer.createEl("button", {
        cls: "a-tl-btn a-tl-btn-ghost-danger",
        attr: { type: "button" }
      });
      const removeIcon = remove.createSpan({ cls: "a-tl-btn-icon" });
      (0, import_obsidian5.setIcon)(removeIcon, "trash-2");
      remove.createSpan({ text: this.plugin.t("mood.remove") });
      remove.addEventListener("click", () => void this.remove(formatted));
    }
    footer.createDiv({ cls: "a-tl-modal-spacer" });
    const cancel = footer.createEl("button", {
      cls: "a-tl-btn a-tl-btn-ghost",
      text: this.plugin.t("mood.cancel"),
      attr: { type: "button" }
    });
    cancel.addEventListener("click", () => this.close());
    const save = footer.createEl("button", {
      cls: "a-tl-btn a-tl-btn-primary mod-cta",
      attr: { type: "button" }
    });
    const saveIcon = save.createSpan({ cls: "a-tl-btn-icon" });
    (0, import_obsidian5.setIcon)(saveIcon, "check");
    save.createSpan({ text: this.plugin.t("mood.save") });
    save.addEventListener("click", () => void this.save(formatted));
  }
  select(score) {
    this.selected = score;
    for (const btn of this.optionButtons) {
      btn.classList.remove("is-selected");
      btn.setAttribute("aria-pressed", "false");
    }
    const index = MOOD_OPTIONS.findIndex((option) => option.score === score);
    const button = this.optionButtons[index];
    if (button) {
      button.addClass("is-selected");
      button.setAttribute("aria-pressed", "true");
    }
  }
  parseLabels() {
    return (this.labelsInput?.value ?? "").split(/[,，]/).map((label) => label.trim()).filter(Boolean);
  }
  togglePresetLabel(preset) {
    const labels = this.parseLabels();
    const key = preset.toLowerCase();
    const existingIndex = labels.findIndex((label) => label.toLowerCase() === key);
    if (existingIndex >= 0) labels.splice(existingIndex, 1);
    else labels.push(preset);
    if (this.labelsInput) this.labelsInput.value = labels.join(", ");
    this.syncChipsFromInput();
  }
  syncChipsFromInput() {
    const keys = this.parseLabels().map((label) => label.toLowerCase());
    for (const [key, chip] of this.chipButtons) {
      const active = keys.includes(key);
      chip.classList.toggle("is-selected", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    }
  }
  async save(formatted) {
    if (this.selected === null || !isMoodScore(this.selected)) {
      new import_obsidian5.Notice(this.plugin.t("mood.pickFirst"));
      return;
    }
    try {
      const labels = this.parseLabels();
      const previous = this.plugin.moods.getRecord(this.date);
      await this.plugin.moods.setRecord(this.date, {
        score: this.selected,
        labels,
        note: this.noteInput?.value ?? ""
      });
      await this.plugin.syncMoodLabelsToNote(this.date, previous?.labels ?? [], labels);
      new import_obsidian5.Notice(this.plugin.t("mood.saved", { date: formatted }));
      this.close();
    } catch (error) {
      new import_obsidian5.Notice(String(error));
    }
  }
  async remove(formatted) {
    try {
      const previous = this.plugin.moods.getRecord(this.date);
      await this.plugin.moods.removeRecord(this.date);
      await this.plugin.syncMoodLabelsToNote(this.date, previous?.labels ?? [], []);
      new import_obsidian5.Notice(this.plugin.t("mood.removed", { date: formatted }));
      this.close();
    } catch (error) {
      new import_obsidian5.Notice(String(error));
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/modals/create-note-modal.ts
var import_obsidian6 = require("obsidian");
var CreateNoteModal = class extends import_obsidian6.Modal {
  constructor(app, plugin, date) {
    super(app);
    this.plugin = plugin;
    this.date = date;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("a-tl-modal");
    contentEl.addClass("a-tl-create-modal");
    const header = contentEl.createDiv({ cls: "a-tl-modal-header" });
    header.createEl("h3", { text: this.plugin.t("cal.createTitle") });
    header.createDiv({ cls: "a-tl-modal-subtitle", text: this.date });
    contentEl.createDiv({
      cls: "a-tl-modal-date",
      text: formatIsoForDisplay(this.date, this.plugin.language)
    });
    contentEl.createEl("p", { cls: "a-tl-modal-desc", text: this.plugin.t("cal.createHint") });
    const path = buildDailyNotePath(
      this.plugin.settings.dailyFolder,
      this.plugin.settings.dateFormat,
      this.date
    );
    const preview = contentEl.createDiv({ cls: "a-tl-modal-path" });
    const previewIcon = preview.createSpan({ cls: "a-tl-btn-icon" });
    (0, import_obsidian6.setIcon)(previewIcon, "file-text");
    preview.createSpan({ cls: "a-tl-modal-path-label", text: this.plugin.t("cal.createPath") });
    preview.createEl("code", { text: path });
    const footer = contentEl.createDiv({ cls: "a-tl-modal-footer" });
    footer.createDiv({ cls: "a-tl-modal-spacer" });
    const cancel = footer.createEl("button", {
      cls: "a-tl-btn a-tl-btn-ghost",
      text: this.plugin.t("cal.cancel"),
      attr: { type: "button" }
    });
    cancel.addEventListener("click", () => this.close());
    const confirm = footer.createEl("button", {
      cls: "a-tl-btn a-tl-btn-primary mod-cta",
      attr: { type: "button" }
    });
    const confirmIcon = confirm.createSpan({ cls: "a-tl-btn-icon" });
    (0, import_obsidian6.setIcon)(confirmIcon, "calendar-plus");
    confirm.createSpan({ text: this.plugin.t("cal.createConfirm") });
    confirm.addEventListener("click", () => {
      this.close();
      void this.plugin.createDailyNote(this.date);
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/settings-tab.ts
var import_obsidian7 = require("obsidian");
var _ATimelineSettingTab = class _ATimelineSettingTab extends import_obsidian7.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  readBannerGalleryOpen() {
    try {
      return window.localStorage.getItem(_ATimelineSettingTab.BANNER_GALLERY_KEY) === "1";
    } catch {
      return false;
    }
  }
  writeBannerGalleryOpen(open) {
    try {
      window.localStorage.setItem(_ATimelineSettingTab.BANNER_GALLERY_KEY, open ? "1" : "0");
    } catch {
    }
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("a-tl-settings");
    const t = (key, vars) => this.plugin.t(key, vars);
    const settings = this.plugin.settings;
    const heading = (key) => {
      new import_obsidian7.Setting(containerEl).setName(t(key)).setHeading();
    };
    const choice = (nameKey, descKey, options, current, onSelect) => {
      const setting = new import_obsidian7.Setting(containerEl).setName(t(nameKey)).setDesc(t(descKey));
      new Dropdown(setting.controlEl, {
        ariaLabel: t(nameKey),
        options,
        value: current,
        onChange: (value) => {
          if (value === current) return;
          void onSelect(value);
        }
      });
    };
    new import_obsidian7.Setting(containerEl).setName(t("plugin.name")).setHeading();
    containerEl.createEl("p", { cls: "setting-item-description a-tl-settings-intro", text: t("settings.intro") });
    heading("settings.general");
    const languageSetting = new import_obsidian7.Setting(containerEl).setName(t("settings.language")).setDesc(t("settings.languageDesc"));
    new Dropdown(languageSetting.controlEl, {
      ariaLabel: t("settings.language"),
      value: settings.language,
      options: [
        { value: "auto", label: t("settings.languageAuto"), icon: "globe" },
        { value: "zh", label: "\u7B80\u4F53\u4E2D\u6587", icon: "languages" },
        { value: "en", label: "English", icon: "languages" }
      ],
      onChange: (value) => {
        void this.plugin.saveSettings({ language: value }).then(() => this.display());
      }
    });
    choice(
      "settings.weekStart",
      "settings.weekStartDesc",
      [
        { value: "monday", label: t("settings.weekStartMonday"), icon: "calendar-days" },
        { value: "sunday", label: t("settings.weekStartSunday"), icon: "calendar" }
      ],
      settings.weekStart,
      async (value) => {
        if (value === settings.weekStart) return;
        await this.plugin.saveSettings({ weekStart: value });
        this.display();
      }
    );
    heading("settings.journal");
    new import_obsidian7.Setting(containerEl).setName(t("settings.dailyFolder")).setDesc(t("settings.dailyFolderDesc")).addText((text) => {
      text.setPlaceholder("Timeline/Daily").setValue(settings.dailyFolder);
      text.onChange(async (value) => {
        await this.plugin.saveSettings({ dailyFolder: value });
      });
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.dateFormat")).setDesc(t("settings.dateFormatDesc")).addText((text) => {
      text.setPlaceholder("YYYY-MM-DD").setValue(settings.dateFormat);
      text.onChange(async (value) => {
        await this.plugin.saveSettings({ dateFormat: value });
      });
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.dateField")).setDesc(t("settings.dateFieldDesc")).addText((text) => {
      text.setPlaceholder("date").setValue(settings.dateField);
      text.onChange(async (value) => {
        await this.plugin.saveSettings({ dateField: value });
      });
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.templatePath")).setDesc(t("settings.templatePathDesc")).addText((text) => {
      text.setPlaceholder("Templates/Daily.md").setValue(settings.templatePath);
      text.onChange(async (value) => {
        await this.plugin.saveSettings({ templatePath: value });
      });
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.confirmCreate")).setDesc(t("settings.confirmCreateDesc")).addToggle((toggle) => {
      toggle.setValue(settings.confirmCreate).onChange(async (value) => {
        await this.plugin.saveSettings({ confirmCreate: value });
      });
    });
    heading("settings.banner");
    const bannerSetting = new import_obsidian7.Setting(containerEl).setName(t("settings.defaultBanner")).setDesc(t("settings.defaultBannerDesc"));
    new Dropdown(bannerSetting.controlEl, {
      ariaLabel: t("settings.defaultBanner"),
      value: settings.defaultBanner,
      // the longest option is a full sentence — keep the control a third of its natural width
      widthRatio: 1 / 3,
      options: [
        { value: "", label: t("banner.none"), icon: "circle-off" },
        { value: RANDOM_BANNER_VALUE, label: t("settings.defaultBannerRandom"), icon: "shuffle" },
        ...BUILTIN_BANNERS.map((banner) => ({
          value: BUILTIN_BANNER_PREFIX + banner.id,
          label: t(banner.labelKey),
          icon: "image"
        }))
      ],
      onChange: (value) => {
        void this.plugin.saveSettings({ defaultBanner: value });
      }
    });
    const gallery = containerEl.createEl("details", { cls: "a-tl-banner-details" });
    gallery.open = this.readBannerGalleryOpen();
    const summary = gallery.createEl("summary", { cls: "a-tl-banner-summary" });
    const summaryIcon = summary.createSpan({ cls: "a-tl-banner-summary-icon" });
    (0, import_obsidian7.setIcon)(summaryIcon, "image");
    summary.createSpan({ cls: "a-tl-banner-summary-title", text: t("settings.bannerGallery") });
    summary.createSpan({ cls: "a-tl-banner-summary-count", text: String(BUILTIN_BANNERS.length) });
    const summaryChevron = summary.createSpan({ cls: "a-tl-banner-summary-chevron" });
    (0, import_obsidian7.setIcon)(summaryChevron, "chevron-down");
    gallery.createDiv({ cls: "setting-item-description a-tl-banner-summary-desc", text: t("settings.bannerGalleryDesc") });
    const bannerGallery = gallery.createDiv({ cls: "a-tl-banner-gallery" });
    for (const banner of BUILTIN_BANNERS) {
      const item = bannerGallery.createDiv({ cls: "a-tl-banner-gallery-item" });
      item.createEl("img", {
        cls: "a-tl-banner-thumb",
        attr: { src: builtinBannerUrl(BUILTIN_BANNER_PREFIX + banner.id) ?? "", alt: t(banner.labelKey), loading: "lazy" }
      });
      item.createSpan({ cls: "a-tl-banner-name", text: t(banner.labelKey) });
      item.createSpan({ cls: "a-tl-banner-gallery-id", text: BUILTIN_BANNER_PREFIX + banner.id });
    }
    gallery.addEventListener("toggle", () => this.writeBannerGalleryOpen(gallery.open));
    heading("settings.calendar");
    new import_obsidian7.Setting(containerEl).setName(t("settings.showCalendarMood")).setDesc(t("settings.showCalendarMoodDesc")).addToggle((toggle) => {
      toggle.setValue(settings.showCalendarMood).onChange(async (value) => {
        await this.plugin.saveSettings({ showCalendarMood: value });
        this.display();
      });
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.showMoodBoard")).setDesc(t("settings.showMoodBoardDesc")).addToggle((toggle) => {
      toggle.setValue(settings.showMoodBoard).onChange(async (value) => {
        await this.plugin.saveSettings({ showMoodBoard: value });
      });
    });
    choice(
      "settings.moodMarkerStyle",
      "settings.moodMarkerStyleDesc",
      [
        { value: "dot", label: t("settings.moodMarkerDot"), icon: "circle" },
        { value: "bar", label: t("settings.moodMarkerBar"), icon: "minus" }
      ],
      settings.moodMarkerStyle,
      async (value) => {
        if (value === settings.moodMarkerStyle) return;
        await this.plugin.saveSettings({ moodMarkerStyle: value });
        this.display();
      }
    );
    new import_obsidian7.Setting(containerEl).setName(t("settings.showNoteCountBadge")).setDesc(t("settings.showNoteCountBadgeDesc")).addToggle((toggle) => {
      toggle.setValue(settings.showNoteCountBadge).onChange(async (value) => {
        await this.plugin.saveSettings({ showNoteCountBadge: value });
      });
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.showOnThisDay")).setDesc(t("settings.showOnThisDayDesc")).addToggle((toggle) => {
      toggle.setValue(settings.showOnThisDay).onChange(async (value) => {
        await this.plugin.saveSettings({ showOnThisDay: value });
      });
    });
    heading("settings.timeline");
    new import_obsidian7.Setting(containerEl).setName(t("settings.showExcerpt")).setDesc(t("settings.showExcerptDesc")).addToggle((toggle) => {
      toggle.setValue(settings.showExcerpt).onChange(async (value) => {
        await this.plugin.saveSettings({ showExcerpt: value });
      });
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.showCover")).setDesc(t("settings.showCoverDesc")).addToggle((toggle) => {
      toggle.setValue(settings.showCover).onChange(async (value) => {
        await this.plugin.saveSettings({ showCover: value });
      });
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.pageSize")).setDesc(t("settings.pageSizeDesc")).addSlider((slider) => {
      slider.setLimits(10, 200, 10).setValue(settings.timelinePageSize).setDynamicTooltip().onChange(async (value) => {
        await this.plugin.saveSettings({ timelinePageSize: value });
      });
    });
    heading("settings.data");
    new import_obsidian7.Setting(containerEl).setName(t("settings.legend")).setDesc(t("settings.legendDesc"));
    const legend = containerEl.createDiv({ cls: "a-tl-settings-legend" });
    const legendChips = /* @__PURE__ */ new Map();
    for (const option of MOOD_OPTIONS) {
      const chip = legend.createDiv({ cls: "a-tl-legend-chip" });
      chip.setCssProps({ "--a-tl-mood-color": moodColor(option.score, settings.moodColors) });
      chip.createSpan({ cls: "a-tl-legend-dot" });
      chip.createSpan({ cls: "a-tl-legend-label", text: this.plugin.t(option.labelKey) });
      legendChips.set(option.score, chip);
    }
    new import_obsidian7.Setting(containerEl).setName(t("settings.moodColors")).setDesc(t("settings.moodColorsDesc"));
    const colorEditor = containerEl.createDiv({ cls: "a-tl-mood-colors" });
    const swatches = /* @__PURE__ */ new Map();
    const applyMoodColors = (colors) => {
      for (const option of MOOD_OPTIONS) {
        const color = moodColor(option.score, colors);
        legendChips.get(option.score)?.setCssProps({ "--a-tl-mood-color": color });
        const swatch = swatches.get(option.score);
        if (!swatch) continue;
        swatch.item.setCssProps({ "--a-tl-mood-color": color });
        swatch.input.value = color;
        swatch.hex.textContent = color;
      }
    };
    for (const option of MOOD_OPTIONS) {
      const color = moodColor(option.score, settings.moodColors);
      const item = colorEditor.createDiv({ cls: "a-tl-mood-color-item" });
      item.setCssProps({ "--a-tl-mood-color": color });
      const input = item.createEl("input", {
        cls: "a-tl-mood-color-input",
        attr: {
          type: "color",
          value: color,
          "aria-label": t("settings.moodColorAria", { mood: t(option.labelKey) })
        }
      });
      input.value = color;
      item.createSpan({ cls: "a-tl-mood-color-label", text: option.emoji + " " + t(option.labelKey) });
      const hex = item.createSpan({ cls: "a-tl-mood-color-hex", text: color });
      swatches.set(option.score, { item, input, hex });
      input.addEventListener("change", () => {
        const next = normalizeHexColor(input.value) ?? DEFAULT_MOOD_COLORS[option.score];
        const colors = { ...this.plugin.settings.moodColors, [option.score]: next };
        void this.plugin.saveSettings({ moodColors: colors }).then(() => applyMoodColors(this.plugin.settings.moodColors));
      });
    }
    const colorResetRow = containerEl.createDiv({ cls: "a-tl-mood-colors-reset" });
    const colorResetBtn = colorResetRow.createEl("button", {
      cls: "a-tl-btn a-tl-btn-ghost",
      text: t("settings.moodColorsReset"),
      attr: { type: "button" }
    });
    colorResetBtn.addEventListener("click", () => {
      void this.plugin.saveSettings({ moodColors: { ...DEFAULT_MOOD_COLORS } }).then(() => applyMoodColors(this.plugin.settings.moodColors));
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.metadataPath")).setDesc(t("settings.metadataPathDesc")).addText((text) => {
      text.setPlaceholder("Timeline/timeline-metadata.json").setValue(settings.metadataPath);
      text.inputEl.addEventListener("blur", () => {
        void this.plugin.saveSettings({ metadataPath: text.getValue() });
      });
    });
    new import_obsidian7.Setting(containerEl).setName(t("settings.export")).setDesc(t("settings.exportDesc")).addButton((button) => {
      button.setButtonText(t("settings.exportJson")).onClick(() => void this.plugin.exportMoods("json"));
    }).addButton((button) => {
      button.setButtonText(t("settings.exportCsv")).onClick(() => void this.plugin.exportMoods("csv"));
    });
    const fileInput = containerEl.createEl("input", {
      cls: "a-tl-import-input",
      attr: { type: "file", accept: ".json,application/json" }
    });
    const importSetting = new import_obsidian7.Setting(containerEl).setName(t("settings.import")).setDesc(t("settings.importDesc")).addButton((button) => {
      button.setButtonText(t("settings.importChoose")).setIcon("upload").onClick(() => fileInput.click());
    });
    const importFile = importSetting.controlEl.createSpan({
      cls: "a-tl-import-file",
      text: t("settings.importNoFile")
    });
    const statsSetting = new import_obsidian7.Setting(containerEl).setName(t("settings.stats"));
    const updateStats = () => {
      const records = this.plugin.moods.exportRecords();
      const count = Object.keys(records).length;
      const streak = computeStreak(records, todayIso());
      statsSetting.setDesc(count > 0 ? t("settings.statsValue", { count, streak }) : t("settings.statsEmpty"));
    };
    updateStats();
    fileInput.addEventListener("change", () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      importFile.textContent = file.name;
      void file.text().then(async (text) => {
        await this.plugin.importMoodBackup(text);
        fileInput.value = "";
        updateStats();
      });
    });
    new import_obsidian7.Setting(containerEl).setClass("a-tl-settings-reset").setName(t("settings.reset")).setDesc(t("settings.resetDesc")).addButton((button) => {
      button.setButtonText(t("settings.resetButton")).setWarning().onClick(async () => {
        await this.plugin.saveSettings({ ...DEFAULT_SETTINGS });
        new import_obsidian7.Notice(t("settings.resetDone"));
        this.display();
      });
    });
  }
};
__publicField(_ATimelineSettingTab, "BANNER_GALLERY_KEY", "a-timeline:settings-banner-gallery-open");
var ATimelineSettingTab = _ATimelineSettingTab;

// src/workspace-utils.ts
function findLeafForFile(leaves, path) {
  for (const leaf of leaves) {
    const view = leaf.view;
    if (view && view.file && view.file.path === path) return leaf;
  }
  return null;
}

// src/modals/banner-modal.ts
var import_obsidian8 = require("obsidian");
var BannerModal = class extends import_obsidian8.Modal {
  constructor(app, plugin, path) {
    super(app);
    this.plugin = plugin;
    __publicField(this, "path");
    __publicField(this, "currentId");
    this.path = path;
    const entry = plugin.index.getByPath(path);
    this.currentId = builtinBannerId(entry?.cover ?? null);
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("a-tl-modal");
    contentEl.addClass("a-tl-banner-modal");
    const header = contentEl.createDiv({ cls: "a-tl-modal-header" });
    header.createEl("h3", { text: this.plugin.t("banner.title") });
    header.createDiv({ cls: "a-tl-modal-subtitle", text: this.path });
    contentEl.createEl("p", { cls: "a-tl-banner-hint", text: this.plugin.t("banner.hint") });
    const grid = contentEl.createDiv({ cls: "a-tl-banner-grid" });
    for (const banner of BUILTIN_BANNERS) {
      const name = this.plugin.t(banner.labelKey);
      const selected = banner.id === this.currentId;
      const button = grid.createEl("button", {
        cls: "a-tl-banner-option" + (selected ? " is-selected" : ""),
        attr: { type: "button", "aria-pressed": selected ? "true" : "false", title: name }
      });
      button.createEl("img", {
        cls: "a-tl-banner-thumb",
        attr: { src: builtinBannerUrl(BUILTIN_BANNER_PREFIX + banner.id) ?? "", alt: "", loading: "lazy" }
      });
      button.createSpan({ cls: "a-tl-banner-name", text: name });
      button.addEventListener("click", () => void this.choose(banner.id));
    }
    const footer = contentEl.createDiv({ cls: "a-tl-modal-footer" });
    if (this.currentId) {
      const remove = footer.createEl("button", {
        cls: "a-tl-btn a-tl-btn-ghost-danger a-tl-banner-remove",
        text: this.plugin.t("banner.remove"),
        attr: { type: "button" }
      });
      remove.addEventListener("click", () => void this.choose(null));
    }
    footer.createDiv({ cls: "a-tl-modal-spacer" });
    const close = footer.createEl("button", {
      cls: "a-tl-btn a-tl-btn-ghost",
      text: this.plugin.t("banner.close"),
      attr: { type: "button" }
    });
    close.addEventListener("click", () => this.close());
  }
  async choose(id) {
    const ok = await this.plugin.setEntryBanner(this.path, id ? BUILTIN_BANNER_PREFIX + id : null);
    if (!ok) {
      new import_obsidian8.Notice(this.plugin.t("banner.failed"));
    } else if (id) {
      new import_obsidian8.Notice(this.plugin.t("banner.applied", { name: this.plugin.t("banner.builtin." + id) }));
    } else {
      new import_obsidian8.Notice(this.plugin.t("banner.removed"));
    }
    this.close();
  }
};

// src/plugin.ts
var ATimelinePlugin = class extends import_obsidian9.Plugin {
  constructor() {
    super(...arguments);
    __publicField(this, "settings", { ...DEFAULT_SETTINGS });
    __publicField(this, "index", new JournalIndex());
    __publicField(this, "moods");
    __publicField(this, "language", "zh");
    __publicField(this, "dataListeners", /* @__PURE__ */ new Set());
    __publicField(this, "pendingPaths", /* @__PURE__ */ new Set());
    __publicField(this, "refreshTimer", null);
    __publicField(this, "scheduledRefresh", null);
    // ------------------------------------------------------------ vault index
    __publicField(this, "vaultEventsRegistered", false);
  }
  async onload() {
    await this.loadSettings();
    this.language = resolveLanguage(this.settings.language, this.navigatorLanguage());
    this.initMoodStore();
    await this.moods.load();
    this.registerView(VIEW_TYPE_CALENDAR, (leaf) => new CalendarView(leaf, this));
    this.registerView(VIEW_TYPE_TIMELINE, (leaf) => new TimelineView(leaf, this));
    this.addRibbonIcon("calendar-range", this.t("ribbon.tooltip"), () => {
      void this.openCalendar();
    });
    this.addCommand({
      id: "open-calendar",
      name: this.t("cmd.openCalendar"),
      callback: () => void this.openCalendar()
    });
    this.addCommand({
      id: "open-timeline",
      name: this.t("cmd.openTimeline"),
      callback: () => void this.openTimeline()
    });
    this.addCommand({
      id: "record-mood-today",
      name: this.t("cmd.recordMoodToday"),
      callback: () => this.openMoodModal(todayIso())
    });
    this.addCommand({
      id: "create-today-note",
      name: this.t("cmd.createTodayNote"),
      callback: () => void this.createDailyNote(todayIso())
    });
    this.addCommand({
      id: "choose-banner",
      name: this.t("cmd.chooseBanner"),
      callback: () => this.chooseBannerForActiveFile()
    });
    this.addSettingTab(new ATimelineSettingTab(this.app, this));
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        if (!(file instanceof import_obsidian9.TFile) || file.extension !== "md") return;
        menu.addItem((item) => {
          item.setTitle(this.t("cmd.chooseBanner")).setIcon("image").onClick(() => this.openBannerModal(file.path));
        });
      })
    );
    this.registerVaultEvents();
    this.app.workspace.onLayoutReady(() => {
      void this.refreshIndex();
    });
  }
  onunload() {
    if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
    if (this.scheduledRefresh !== null) window.clearTimeout(this.scheduledRefresh);
    this.refreshTimer = null;
    this.scheduledRefresh = null;
  }
  // ---------------------------------------------------------------- settings
  async loadSettings() {
    const raw = await this.loadData();
    this.settings = normalizeSettings(raw);
  }
  /**
   * `data.json` was changed on disk by something other than this plugin (Sync, a manual edit, …).
   * Reload the settings and repaint the open views so the new colours / options take effect.
   */
  async onExternalSettingsChange() {
    const previous = this.settings;
    const raw = await this.loadData();
    const next = normalizeSettings(raw);
    if (JSON.stringify(next) === JSON.stringify(previous)) return;
    this.settings = next;
    this.language = resolveLanguage(next.language, this.navigatorLanguage());
    if (next.metadataPath !== previous.metadataPath) {
      await this.reloadMoodStore();
    }
    this.emitDataChange();
  }
  async saveSettings(patch) {
    const previous = this.settings;
    const next = patch ? normalizeSettings({ ...previous, ...patch }) : previous;
    this.settings = next;
    await this.saveData(this.settings);
    this.language = resolveLanguage(next.language, this.navigatorLanguage());
    if (next.metadataPath !== previous.metadataPath) {
      await this.reloadMoodStore();
    }
    if (next.dailyFolder !== previous.dailyFolder || next.dateFormat !== previous.dateFormat || next.dateField !== previous.dateField) {
      this.scheduleRefresh();
    }
    this.emitDataChange();
  }
  navigatorLanguage() {
    if (typeof navigator !== "undefined" && typeof navigator.language === "string") {
      return navigator.language;
    }
    return "zh";
  }
  // ------------------------------------------------------------------- i18n
  t(key, vars) {
    return translate(this.language, key, vars);
  }
  moodLabel(score) {
    return this.t(moodOption(score).labelKey);
  }
  // ------------------------------------------------------------------- mood
  initMoodStore() {
    const adapter = this.app.vault.adapter;
    this.moods = new MoodStore({
      read: async () => {
        const path = (0, import_obsidian9.normalizePath)(this.settings.metadataPath);
        if (!await adapter.exists(path)) return null;
        return adapter.read(path);
      },
      write: async (text) => {
        const path = (0, import_obsidian9.normalizePath)(this.settings.metadataPath);
        const folder = parentFolder(path);
        if (folder) await this.ensureFolder(folder);
        await adapter.write(path, text);
      }
    });
    this.moods.onChange(() => this.emitDataChange());
  }
  async reloadMoodStore() {
    this.initMoodStore();
    await this.moods.load();
  }
  // ------------------------------------------------------------ data change
  onDataChange(listener) {
    this.dataListeners.add(listener);
    return () => this.dataListeners.delete(listener);
  }
  emitDataChange() {
    for (const listener of [...this.dataListeners]) listener();
  }
  registerVaultEvents() {
    if (this.vaultEventsRegistered) return;
    this.vaultEventsRegistered = true;
    const queue = (file) => {
      if (file.extension !== "md") return;
      this.pendingPaths.add(file.path);
      if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
      this.refreshTimer = window.setTimeout(() => {
        this.refreshTimer = null;
        void this.flushPendingPaths();
      }, 400);
    };
    this.registerEvent(
      this.app.vault.on("create", (file) => {
        if (file instanceof import_obsidian9.TFile) queue(file);
      })
    );
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (file instanceof import_obsidian9.TFile) queue(file);
      })
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        if (file instanceof import_obsidian9.TFile) {
          if (this.index.removePath(file.path)) this.emitDataChange();
        }
      })
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        if (this.index.removePath(oldPath)) this.emitDataChange();
        if (file instanceof import_obsidian9.TFile) queue(file);
      })
    );
  }
  async flushPendingPaths() {
    const paths = [...this.pendingPaths];
    this.pendingPaths.clear();
    for (const path of paths) {
      const abstractFile = this.app.vault.getAbstractFileByPath(path);
      if (abstractFile instanceof import_obsidian9.TFile) await this.reindexFile(abstractFile);
      else if (this.index.removePath(path)) this.emitDataChange();
    }
  }
  parseOptions() {
    return { dateFormat: this.settings.dateFormat, dateField: this.settings.dateField };
  }
  async refreshIndex() {
    const files = this.app.vault.getMarkdownFiles().filter((file) => isPathInFolder(file.path, this.settings.dailyFolder));
    const sources = [];
    for (const file of files) {
      try {
        const content = await this.app.vault.cachedRead(file);
        sources.push({
          path: file.path,
          basename: file.basename,
          content,
          mtime: file.stat.mtime,
          relativePath: stripExtension(relativeToFolder(file.path, this.settings.dailyFolder))
        });
      } catch (error) {
        console.error("[A Timeline] failed to read", file.path, error);
      }
    }
    this.index.rebuild(sources, this.parseOptions());
    this.emitDataChange();
  }
  scheduleRefresh() {
    if (this.scheduledRefresh !== null) window.clearTimeout(this.scheduledRefresh);
    this.scheduledRefresh = window.setTimeout(() => {
      this.scheduledRefresh = null;
      void this.refreshIndex();
    }, 600);
  }
  async reindexFile(file) {
    if (!isPathInFolder(file.path, this.settings.dailyFolder)) {
      if (this.index.removePath(file.path)) this.emitDataChange();
      return;
    }
    try {
      const content = await this.app.vault.cachedRead(file);
      const source = {
        path: file.path,
        basename: file.basename,
        content,
        mtime: file.stat.mtime,
        relativePath: stripExtension(relativeToFolder(file.path, this.settings.dailyFolder))
      };
      const entry = parseJournalNote(source, this.parseOptions());
      if (entry) this.index.upsert(entry);
      else this.index.removePath(file.path);
      this.emitDataChange();
    } catch (error) {
      console.error("[A Timeline] failed to reindex", file.path, error);
    }
  }
  // ------------------------------------------------------------------- files
  async ensureFolder(folder) {
    const normalized = (0, import_obsidian9.normalizePath)(folder).replace(/^\/+|\/+$/g, "");
    if (!normalized || normalized === ".") return;
    const parts = normalized.split("/");
    let current = "";
    for (const part of parts) {
      current = current ? current + "/" + part : part;
      if (this.app.vault.getAbstractFileByPath(current)) continue;
      try {
        await this.app.vault.createFolder(current);
      } catch (error) {
        if (!this.app.vault.getAbstractFileByPath(current)) throw error;
      }
    }
  }
  resolveCoverUrl(entry) {
    const cover = entry.cover;
    if (!cover) return null;
    const builtin = builtinBannerUrl(cover);
    if (builtin) return builtin;
    if (/^https?:\/\//i.test(cover)) return cover;
    try {
      const file = this.app.metadataCache.getFirstLinkpathDest(cover, entry.path);
      if (!file) return null;
      return this.app.vault.adapter.getResourcePath(file.path);
    } catch (error) {
      console.error("[A Timeline] failed to resolve cover", cover, error);
      return null;
    }
  }
  async openFile(file) {
    const existing = findLeafForFile(this.app.workspace.getLeavesOfType("markdown"), file.path);
    if (existing) {
      await this.app.workspace.revealLeaf(existing);
      return;
    }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.openFile(file);
  }
  async openEntry(entry) {
    const file = this.app.vault.getAbstractFileByPath(entry.path);
    if (file instanceof import_obsidian9.TFile) await this.openFile(file);
  }
  async handleDateClick(date) {
    const entries = this.index.getByDate(date);
    if (entries.length > 0) {
      await this.openEntry(entries[0]);
      return;
    }
    if (this.settings.confirmCreate) {
      new CreateNoteModal(this.app, this, date).open();
    } else {
      await this.createDailyNote(date);
    }
  }
  async createDailyNote(date) {
    const path = (0, import_obsidian9.normalizePath)(buildDailyNotePath(this.settings.dailyFolder, this.settings.dateFormat, date));
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof import_obsidian9.TFile) {
      await this.openFile(existing);
      return existing;
    }
    try {
      const folder = parentFolder(path);
      if (folder) await this.ensureFolder(folder);
      let content = buildDefaultDailyNoteContent(date);
      if (this.settings.templatePath) {
        const templateFile = this.app.vault.getAbstractFileByPath((0, import_obsidian9.normalizePath)(this.settings.templatePath));
        if (templateFile instanceof import_obsidian9.TFile) {
          content = expandTemplate(await this.app.vault.cachedRead(templateFile), date, date);
        }
      }
      content = withDefaultBanner(content, resolveDefaultBanner(this.settings.defaultBanner));
      const file = await this.app.vault.create(path, content);
      await this.reindexFile(file);
      new import_obsidian9.Notice(this.t("notice.noteCreated", { path: file.path }));
      await this.openFile(file);
      return file;
    } catch (error) {
      console.error("[A Timeline] failed to create daily note", error);
      new import_obsidian9.Notice(this.t("notice.createFailed", { error: String(error) }));
      return null;
    }
  }
  // ------------------------------------------------------------------ views
  async openCalendar() {
    const leaf = await this.ensureLeaf(VIEW_TYPE_CALENDAR, "right");
    if (leaf) await this.app.workspace.revealLeaf(leaf);
  }
  async openTimeline() {
    const leaf = await this.ensureLeaf(VIEW_TYPE_TIMELINE, "tab");
    if (leaf) await this.app.workspace.revealLeaf(leaf);
  }
  /** Open the timeline showing only the entries of one mood level (mood board rows). */
  async openTimelineFilteredByMood(score) {
    const leaf = await this.ensureLeaf(VIEW_TYPE_TIMELINE, "tab");
    if (!leaf) return;
    await this.app.workspace.revealLeaf(leaf);
    const view = leaf.view;
    if (view instanceof TimelineView) view.filterByMood(score);
  }
  async ensureLeaf(type, location) {
    const existing = this.app.workspace.getLeavesOfType(type)[0];
    if (existing) return existing;
    let leaf;
    if (location === "right") {
      leaf = this.app.workspace.getRightLeaf(false);
      if (!leaf) return null;
    } else {
      leaf = this.app.workspace.getLeaf("tab");
    }
    await leaf.setViewState({ type, active: true });
    return leaf;
  }
  openMoodModal(date) {
    new MoodModal(this.app, this, date).open();
  }
  // ------------------------------------------------------------------ banner
  chooseBannerForActiveFile() {
    const file = this.app.workspace.getActiveFile();
    if (!file) {
      new import_obsidian9.Notice(this.t("banner.noActiveNote"));
      return;
    }
    this.openBannerModal(file.path);
  }
  openBannerModal(path) {
    new BannerModal(this.app, this, path).open();
  }
  /**
   * Mirror a mood record's labels into that day's note `tags` frontmatter, so the labels
   * (工作 / 学习 / 朋友 …) also show up in the note's Properties → tags list.
   * Labels removed from the mood record are dropped again; unrelated note tags stay.
   */
  async syncMoodLabelsToNote(date, previousLabels, nextLabels) {
    const candidates = this.index.getByDate(date);
    if (candidates.length === 0) return false;
    const activePath = this.app.workspace.getActiveFile()?.path;
    const entry = (activePath ? candidates.find((candidate) => candidate.path === activePath) : void 0) ?? candidates[0];
    const file = this.app.vault.getAbstractFileByPath(entry.path);
    if (!(file instanceof import_obsidian9.TFile)) return false;
    try {
      const content = await this.app.vault.read(file);
      const frontmatter = parseFrontmatter(content);
      const existing = frontmatterTagList(frontmatter.tags ?? frontmatter.tag);
      const next = mergeMoodTags(existing, previousLabels, nextLabels);
      const unchanged = existing.length === next.length && existing.every((tag, i) => tag.toLowerCase() === next[i].toLowerCase());
      if (unchanged) return false;
      const updated = setFrontmatterList(content, tagFieldKey(frontmatter), next);
      if (updated === content) return false;
      await this.app.vault.modify(file, updated);
      await this.reindexFile(file);
      return true;
    } catch (error) {
      console.error("[A Timeline] failed to sync mood labels to note tags", entry.path, error);
      return false;
    }
  }
  /** Write (or remove) the `banner` frontmatter field of a note and reindex it. */
  async setEntryBanner(path, banner) {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof import_obsidian9.TFile)) return false;
    const content = await this.app.vault.read(file);
    const next = setFrontmatterField(content, "banner", banner);
    if (next === content) return false;
    await this.app.vault.modify(file, next);
    await this.reindexFile(file);
    return true;
  }
  // --------------------------------------------------------------- mood data
  async exportMoods(format) {
    const records = this.moods.exportRecords();
    if (Object.keys(records).length === 0) {
      new import_obsidian9.Notice(this.t("notice.noMoodRecords"));
      return;
    }
    const filename = format === "json" ? "a-timeline-moods.json" : "a-timeline-moods.csv";
    const payload = format === "json" ? moodsToJson(records) : moodsToCsv(records);
    downloadText(filename, payload, format === "json" ? "application/json" : "text/csv");
    new import_obsidian9.Notice(this.t("notice.exported", { file: filename }));
  }
  async importMoodBackup(text) {
    const result = parseMoodImport(text);
    if (!result.ok) {
      new import_obsidian9.Notice(this.t("settings.importFailed", { error: result.error }));
      return;
    }
    try {
      const summary = await this.moods.importRecords(result.records, "merge");
      new import_obsidian9.Notice(this.t("settings.importDone", { count: summary.imported }));
    } catch (error) {
      new import_obsidian9.Notice(this.t("settings.importFailed", { error: String(error) }));
    }
  }
};

// src/main.ts
var main_default = ATimelinePlugin;
