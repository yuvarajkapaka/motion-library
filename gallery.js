/* Gallery wiring: builds the background cards, mounts each background only
   while its card is on screen (browsers cap live WebGL canvases), and runs
   every effect demo. */
import { liquidGradient } from "./src/backgrounds/liquid-gradient.js";
import { aurora } from "./src/backgrounds/aurora.js";
import { topography } from "./src/backgrounds/topography.js";
import { metaballs } from "./src/backgrounds/metaballs.js";
import { dotWave } from "./src/backgrounds/dot-wave.js";
import { flowField } from "./src/backgrounds/flow-field.js";
import { ferrofluid } from "./src/backgrounds/ferrofluid.js";
import { filmGrain } from "./src/backgrounds/film-grain.js";
import { gradientMesh } from "./src/backgrounds/gradient-mesh.js";
import { silk } from "./src/backgrounds/silk.js";
import { caustics } from "./src/backgrounds/caustics.js";
import { voronoi } from "./src/backgrounds/voronoi.js";
import { warpStars } from "./src/backgrounds/warp-stars.js";
import { horizonGrid } from "./src/backgrounds/horizon-grid.js";
import { constellation } from "./src/backgrounds/constellation.js";
import { waterRipples } from "./src/backgrounds/water-ripples.js";
import { lineTerrain } from "./src/backgrounds/line-terrain.js";
import { holographic } from "./src/backgrounds/holographic.js";
import { fireflies } from "./src/backgrounds/fireflies.js";
import { tunnel } from "./src/backgrounds/tunnel.js";
import { dither } from "./src/backgrounds/dither.js";
import { smoke } from "./src/backgrounds/smoke.js";
import { preloader } from "./src/loaders/preloader.js";
import { pageTransition } from "./src/loaders/page-transition.js";
import { textRise } from "./src/effects/text-rise.js";
import { textScramble } from "./src/effects/text-scramble.js";
import { splitFlap } from "./src/effects/split-flap.js";
import { marquee } from "./src/effects/marquee.js";
import { magnetic } from "./src/effects/magnetic.js";
import { cursor } from "./src/effects/cursor.js";
import { reveal } from "./src/effects/reveal.js";
import { wordLight } from "./src/effects/word-light.js";
import { counter } from "./src/effects/counter.js";
import { glitch } from "./src/effects/glitch.js";
import { tilt } from "./src/effects/tilt.js";
import { parallax } from "./src/effects/parallax.js";
import { imageTrail } from "./src/effects/image-trail.js";
import { typewriter } from "./src/effects/typewriter.js";
import { stagger } from "./src/effects/stagger.js";
import { highlight } from "./src/effects/highlight.js";
import { scrollProgress } from "./src/effects/scroll-progress.js";
import { spotlight } from "./src/effects/spotlight.js";
import { ripple } from "./src/effects/ripple.js";
import { stackCards } from "./src/effects/stack-cards.js";
import { svgDraw } from "./src/effects/svg-draw.js";
import { textWave } from "./src/effects/text-wave.js";
import { odometer } from "./src/effects/odometer.js";
import { horizontalScroll } from "./src/effects/horizontal-scroll.js";
import { skewScroll } from "./src/effects/skew-scroll.js";
import { buttonFill } from "./src/effects/button-fill.js";

const BACKGROUNDS = [
  { name: "Liquid Gradient", desc: "A silky colour field that folds into itself. The cursor pulls the folds.", run: el => liquidGradient(el), code: `liquidGradient(el, { colors: ["#0B0B10", "#EE4B2B", "#F6D5C8", "#2B0B07"] })` },
  { name: "Aurora", desc: "Curtains of light rippling over a night sky with faint stars. The cursor brightens the curtain it's near.", run: el => aurora(el), code: `aurora(el, { colors: ["#3CFFB0", "#7A5CFF"] })` },
  { name: "Topography", desc: "A living contour map. The terrain breathes; the cursor raises a hill.", run: el => topography(el), code: `topography(el, { line: "#EE4B2B", density: 14 })` },
  { name: "Metaballs", desc: "Blobs that drift, meet and merge like mercury. One follows your cursor.", run: el => metaballs(el), code: `metaballs(el, { color: "#EE4B2B", count: 7 })` },
  { name: "Dot Wave", desc: "A halftone grid; dots swell as waves pass. The cursor sends out ripples.", run: el => dotWave(el), code: `dotWave(el, { gap: 18, accent: "#EE4B2B" })` },
  { name: "Flow Field", desc: "Thousands of particles drifting along an invisible current, leaving silky threads. The cursor stirs it.", run: el => flowField(el), code: `flowField(el, { colors: ["#EE4B2B", "#F2F0EB"], count: 1800 })` },
  { name: "Ferrofluid", desc: "A liquid-metal sphere rippled by harmonic waves; ripples lean toward the cursor.", run: el => ferrofluid(el, { accent: "#EE4B2B", accent2: "#F4F1EC" }), code: `ferrofluid(el, { accent: "#EE4B2B" })`, square: true },
  { name: "Film Grain", desc: "Moving 16mm grain and warm light leaks. A transparent texture you lay over any section.", run: el => filmGrain(el), code: `filmGrain(overlayEl, { grain: .09, leakStrength: .5 })`, overlay: true },
  { name: "Gradient Mesh", desc: "Big soft blobs of colour drifting and blending. Calm, bright, polished.", run: el => gradientMesh(el), code: `gradientMesh(el, { colors: ["#EE4B2B", "#FFB199", "#7A5CFF", "#00C2FF"] })` },
  { name: "Silk", desc: "Folds of satin flowing slowly, catching a sheen on each ridge. The cursor calms the folds.", run: el => silk(el), code: `silk(el, { color: "#B8321C", sheen: "#FFD2C4" })` },
  { name: "Caustics", desc: "The shifting web of light on the floor of a pool. The cursor bends the water.", run: el => caustics(el), code: `caustics(el, { water: "#05303B", light: "#C4FFF6" })` },
  { name: "Voronoi", desc: "Drifting cells like frosted glass tiles with glowing seams; cells near the cursor light up.", run: el => voronoi(el), code: `voronoi(el, { edge: "#EE4B2B", size: 6 })` },
  { name: "Warp Stars", desc: "A starfield streaming toward you; near stars stretch into streaks. The cursor steers.", run: el => warpStars(el), code: `warpStars(el, { tint: "#FF8A6B" })` },
  { name: "Horizon Grid", desc: "A glowing perspective grid rolling toward a striped sun. The cursor tilts the view.", run: el => horizonGrid(el), code: `horizonGrid(el, { line: "#FF3D7F", sun: "#FFB347" })` },
  { name: "Constellation", desc: "Drifting points joined by fine lines; nearby points reach out to your cursor.", run: el => constellation(el), code: `constellation(el, { line: "#EE4B2B", count: 90 })` },
  { name: "Water Ripples", desc: "A real wave simulation: drag the cursor to make ripples that spread, bounce and fade.", run: el => waterRipples(el), code: `waterRipples(el, { color: "#08262E", rain: true })` },
  { name: "Line Terrain", desc: "Stacked ridge lines of a landscape rolling toward you, each hiding the ones behind. The cursor lifts a ridge.", run: el => lineTerrain(el), code: `lineTerrain(el, { lines: 46, accent: "#EE4B2B" })` },
  { name: "Holographic Foil", desc: "Iridescent film shifting through the spectrum as it ripples. The cursor is the light.", run: el => holographic(el), code: `holographic(el, { intensity: 1 })` },
  { name: "Fireflies", desc: "Soft lights at different depths; near ones blur into bokeh. They scatter from your cursor.", run: el => fireflies(el), code: `fireflies(el, { colors: ["#FFD27A", "#EE4B2B"], count: 70 })` },
  { name: "Infinite Tunnel", desc: "Flying down a ringed tube forever. The cursor shifts the vanishing point.", run: el => tunnel(el), code: `tunnel(el, { ring: "#EE4B2B", rings: 10 })` },
  { name: "Dither Gradient", desc: "A moving gradient drawn with a 1-bit dither pattern, like a risograph print.", run: el => dither(el), code: `dither(el, { ink: "#0E0E0E", paper: "#EE4B2B", pixel: 3 })` },
  { name: "Smoke", desc: "Plumes curling upward, lit warm from below. The cursor stirs a swirl.", run: el => smoke(el), code: `smoke(el, { glow: "#EE4B2B" })` },
];

/* ---------- Background cards ---------- */
const grid = document.getElementById("bgGrid");
BACKGROUNDS.forEach((b, i) => {
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <div class="stage${b.overlay ? " overlay-demo" : ""}"><span class="label">${b.name}</span><button class="open" type="button">Full screen</button></div>
    <h3>${b.name}</h3><p>${b.desc}</p><code>${b.code.replace(/</g, "&lt;")}</code>`;
  grid.append(card);
  const stage = card.querySelector(".stage");
  let fx = null;
  // Mount while visible, destroy when far away: keeps live WebGL contexts low.
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !fx) fx = b.run(stage);
    else if (!e.isIntersecting && fx) { fx.destroy(); fx = null; }
  }, { rootMargin: "200px 0px" }).observe(stage);
  card.querySelector(".open").addEventListener("click", () => openFull(i));
});

/* ---------- Full-screen preview ---------- */
const full = document.getElementById("full"), fullStage = document.getElementById("fullStage"), fullName = document.getElementById("fullName");
let fullFx = null, lastFocus = null;
const openFull = i => {
  lastFocus = document.activeElement;
  full.hidden = false; document.body.style.overflow = "hidden";
  fullName.textContent = BACKGROUNDS[i].name;
  fullStage.innerHTML = "";
  fullStage.style.background = BACKGROUNDS[i].overlay ? "linear-gradient(135deg,#1b1b1b,#0b0b0b)" : "";
  if (BACKGROUNDS[i].square) { const box = document.createElement("div"); box.style.cssText = "position:absolute;left:50%;top:50%;width:min(90vh,90vw);aspect-ratio:1;translate:-50% -50%"; fullStage.append(box); fullFx = BACKGROUNDS[i].run(box); fullStage.style.background = "#0E0E0E"; }
  else fullFx = BACKGROUNDS[i].run(fullStage);
  document.getElementById("fullClose").focus();
};
const closeFull = () => { fullFx?.destroy(); fullFx = null; full.hidden = true; document.body.style.overflow = ""; lastFocus?.focus(); };
document.getElementById("fullClose").addEventListener("click", closeFull);
addEventListener("keydown", e => { if (e.key === "Escape" && !full.hidden) closeFull(); });

/* ---------- Effects ---------- */
textRise(document.querySelector(".fx-rise-now"), { by: "words", trigger: "now", stagger: 70, delay: 150 });
const demo = name => document.querySelector(`[data-fx="${name}"] [data-demo]`);
const handles = {
  textRise: textRise(demo("textRise"), { by: "chars" }),
  textRiseLines: textRise(demo("textRiseLines"), { by: "lines" }),
  textScramble: textScramble(demo("textScramble")),
  splitFlap: splitFlap(demo("splitFlap")),
  revealCurtain: reveal(demo("revealCurtain"), { mode: "curtain" }),
  revealMask: reveal(demo("revealMask"), { mode: "mask" }),
  counter: counter(demo("counter")),
  glitch: glitch(demo("glitch"), { trigger: "hover" }),
};
marquee(demo("marquee"), { speed: 70 });
magnetic(demo("magnetic"));
wordLight(demo("wordLight"));
cursor({ color: "#EE4B2B" });
tilt(demo("tilt"), { max: 12 });
parallax(demo("parallax"), { pointer: 40 });
imageTrail(demo("imageTrail"), { images: ["assets/sample.webp", "assets/campus-board.webp", "assets/dub-review.webp", "assets/finova.webp", "assets/dukaan-studio.webp"], size: 240 });
typewriter(demo("typewriter"), { phrases: ["build apps.", "ship AI tools.", "design with motion.", "love good type."] });
handles.stagger = stagger(demo("stagger"));
highlight(document.querySelectorAll('[data-fx="highlight"] mark'));
scrollProgress({ color: "#EE4B2B" });
spotlight(demo("spotlight"), { color: "#EE4B2B" });
ripple(demo("ripple"), { color: "rgba(255,255,255,.55)" });
stackCards(demo("stackCards"), { top: 90 });
handles.svgDraw = svgDraw(demo("svgDraw"));
textWave(demo("textWave"));
const odo = odometer(demo("odometer"), { value: 2026 });
handles.odometer = { play: () => odo.set(Math.floor(1000 + Math.random() * 98000)) };
buttonFill(demo("buttonFill"), { fill: "#EE4B2B", text: "#0E0E0E" });
skewScroll(document.querySelectorAll('[data-fx="skewScroll"] img'), { max: 7 });
horizontalScroll(demo("horizontalScroll"), { track: ".hs-track" });

/* Loaders and transitions, played on demand */
document.querySelectorAll("[data-loader]").forEach(b => b.addEventListener("click", () =>
  preloader({ style: b.dataset.loader, label: "Yuvaraj Kapaka", once: false, minTime: 1600 })));
const transitions = Object.fromEntries(["wipe", "circle", "stack"].map(s => [s, pageTransition({ style: s, intercept: false, color: s === "stack" ? "#0E0E0E" : "#EE4B2B", accent: "#EE4B2B" })]));
document.querySelectorAll("[data-pt]").forEach(b => b.addEventListener("click", async e => {
  const t = transitions[b.dataset.pt];
  await t.cover(e.clientX, e.clientY);
  await new Promise(r => setTimeout(r, 350));          // stands in for the next page loading
  await t.uncover();
}));
document.querySelectorAll(".fx").forEach(card => {
  card.querySelector(".replay")?.addEventListener("click", () => handles[card.dataset.fx]?.play());
});
