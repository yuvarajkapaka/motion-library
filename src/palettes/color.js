/* Colour tools — build palettes from a single colour, in OKLCH so that
   lightness steps look even to the eye (unlike HSL).

   harmony("#EE4B2B", "triadic")        → ["#EE4B2B", "#…", "#…"]
   scale("#EE4B2B")                     → { 50: "#…", 100: "#…", … 950: "#…" }
   rolePalette("#EE4B2B", { mode: "dark" }) → { bg, surface, ink, muted, accent, accent2 }
   contrast("#FFFFFF", "#0E0E0E")       → 19.3  (WCAG ratio; 4.5 = AA body text)
   toCSS(palette) / applyPalette(palette, el)                                */

/* ---------- conversions ---------- */
const toLin = c => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
const toGam = c => (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055);

export function hexToRgb(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map(c => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
export const rgbToHex = rgb => "#" + rgb.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();

export function hexToOklch(hex) {
  const [r, g, b] = hexToRgb(hex).map(toLin);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b);
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b);
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .7936177850 * m - .0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s;
  const B = .0259040371 * l + .7827717662 * m - .8086757660 * s;
  return { l: L, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
}
const oklchToLinear = ({ l, c, h }) => {
  const A = c * Math.cos(h * Math.PI / 180), B = c * Math.sin(h * Math.PI / 180);
  const l_ = (l + .3963377774 * A + .2158037573 * B) ** 3;
  const m_ = (l - .1055613458 * A - .0638541728 * B) ** 3;
  const s_ = (l - .0894841775 * A - 1.2914855480 * B) ** 3;
  return [4.0767416621 * l_ - 3.3077115913 * m_ + .2309699292 * s_,
         -1.2684380046 * l_ + 2.6097574011 * m_ - .3413193965 * s_,
         -.0041960863 * l_ - .7034186147 * m_ + 1.7076147010 * s_];
};
/** OKLCH to hex. Out-of-gamut colours keep their lightness and hue and lose chroma until they fit. */
export function oklchToHex({ l, c, h }) {
  l = Math.min(1, Math.max(0, l));
  const fits = cc => oklchToLinear({ l, c: cc, h }).every(v => v >= -1e-4 && v <= 1 + 1e-4);
  if (!fits(c)) { let lo = 0, hi = c; for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; fits(mid) ? lo = mid : hi = mid; } c = lo; }
  return rgbToHex(oklchToLinear({ l, c, h }).map(toGam));
}

/* ---------- contrast ---------- */
export function luminance(hex) { const [r, g, b] = hexToRgb(hex).map(toLin); return .2126 * r + .7152 * g + .0722 * b; }
export function contrast(a, b) { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return Math.round((x + .05) / (y + .05) * 10) / 10; }
/** "AAA" ≥ 7, "AA" ≥ 4.5, "AA large" ≥ 3 (headings, icons, buttons), else "fail". */
export const grade = r => (r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA large" : "fail");

/** Nudge a colour's lightness until it reaches a contrast ratio against a background. */
export function ensureContrast(hex, bg, min = 4.5) {
  const o = hexToOklch(hex), dir = luminance(bg) > .18 ? -1 : 1;
  let out = hex;
  for (let i = 0; i < 60 && contrast(out, bg) < min; i++) { o.l += dir * .01; out = oklchToHex(o); }
  return out;
}

/* ---------- palette models ---------- */
export const MODELS = {
  monochrome:    { label: "Monochrome",          hues: [0, 0, 0, 0, 0],      light: [.92, .78, 0, .42, .26] },
  analogous:     { label: "Analogous",           hues: [-40, -20, 0, 20, 40] },
  complementary: { label: "Complementary",       hues: [0, 0, 180, 180, 0],  light: [0, .88, 0, .86, .25] },
  split:         { label: "Split complementary", hues: [0, 150, 210, 0, 0],  light: [0, 0, 0, .9, .24] },
  triadic:       { label: "Triadic",             hues: [0, 120, 240, 0, 0],  light: [0, 0, 0, .92, .24] },
  tetradic:      { label: "Tetradic",            hues: [0, 90, 180, 270, 0], light: [0, 0, 0, 0, .24] },
};
/** Five colours from one base colour using a colour-wheel model. A 0 in `light` keeps the base lightness. */
export function harmony(base, model = "analogous") {
  const o = hexToOklch(base), m = MODELS[model] || MODELS.analogous;
  return m.hues.map((dh, i) => {
    const L = m.light?.[i] || o.l;
    const c = L > .85 ? Math.min(o.c, .04) : L < .3 ? Math.min(o.c, .05) : o.c;   // pale tints and deep shades carry less chroma
    return oklchToHex({ l: L, c, h: (o.h + dh + 360) % 360 });
  });
}

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const STEP_L = [.975, .94, .88, .8, .71, .63, .55, .47, .39, .31, .24];
const STEP_C = [.1, .22, .45, .7, .9, 1, 1, .92, .8, .66, .52];
/** An 11-step tint-to-shade scale (50 … 950), the format Tailwind and most design systems use. */
export function scale(base) {
  const o = hexToOklch(base);
  return Object.fromEntries(STEPS.map((s, i) => [s, oklchToHex({ l: STEP_L[i], c: Math.max(o.c, .02) * STEP_C[i], h: o.h })]));
}

/** A full set of roles for a site from one accent colour, with readable text guaranteed. */
export function rolePalette(accent, { mode = "light" } = {}) {
  const { h, c } = hexToOklch(accent);
  const dark = mode === "dark";
  const bg = oklchToHex({ l: dark ? .17 : .985, c: dark ? .012 : .006, h });
  const surface = oklchToHex({ l: dark ? .225 : .955, c: dark ? .016 : .012, h });
  const ink = oklchToHex({ l: dark ? .95 : .2, c: .012, h });
  const muted = ensureContrast(oklchToHex({ l: dark ? .72 : .5, c: .02, h }), bg, 4.5);
  return { bg, surface, ink, muted, accent: ensureContrast(accent, bg, 3), accent2: oklchToHex({ l: dark ? .78 : .55, c: Math.min(.14, c), h: (h + 180) % 360 }) };
}

/* ---------- output ---------- */
export function toCSS(p, { selector = ":root", prefix = "--" } = {}) {
  return `${selector} {\n${Object.entries(p).filter(([, v]) => typeof v === "string" && v.startsWith("#")).map(([k, v]) => `  ${prefix}${k}: ${v};`).join("\n")}\n}`;
}
export function applyPalette(p, el = document.documentElement, prefix = "--") {
  Object.entries(p.colors || p).forEach(([k, v]) => { if (typeof v === "string" && v.startsWith("#")) el.style.setProperty(prefix + k, v); });
}
