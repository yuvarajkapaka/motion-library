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

const BACKGROUNDS = [
  { name: "Liquid Gradient", desc: "A silky colour field that folds into itself. The cursor pulls the folds.", run: el => liquidGradient(el), code: `liquidGradient(el, { colors: ["#0B0B10", "#EE4B2B", "#F6D5C8", "#2B0B07"] })` },
  { name: "Aurora", desc: "Curtains of light rippling over a night sky with faint stars. The cursor brightens the curtain it's near.", run: el => aurora(el), code: `aurora(el, { colors: ["#3CFFB0", "#7A5CFF"] })` },
  { name: "Topography", desc: "A living contour map. The terrain breathes; the cursor raises a hill.", run: el => topography(el), code: `topography(el, { line: "#EE4B2B", density: 14 })` },
  { name: "Metaballs", desc: "Blobs that drift, meet and merge like mercury. One follows your cursor.", run: el => metaballs(el), code: `metaballs(el, { color: "#EE4B2B", count: 7 })` },
  { name: "Dot Wave", desc: "A halftone grid; dots swell as waves pass. The cursor sends out ripples.", run: el => dotWave(el), code: `dotWave(el, { gap: 18, accent: "#EE4B2B" })` },
  { name: "Flow Field", desc: "Thousands of particles drifting along an invisible current, leaving silky threads. The cursor stirs it.", run: el => flowField(el), code: `flowField(el, { colors: ["#EE4B2B", "#F2F0EB"], count: 1800 })` },
  { name: "Ferrofluid", desc: "A liquid-metal sphere rippled by harmonic waves; ripples lean toward the cursor.", run: el => ferrofluid(el, { accent: "#EE4B2B", accent2: "#F4F1EC" }), code: `ferrofluid(el, { accent: "#EE4B2B" })`, square: true },
  { name: "Film Grain", desc: "Moving 16mm grain and warm light leaks. A transparent texture you lay over any section.", run: el => filmGrain(el), code: `filmGrain(overlayEl, { grain: .09, leakStrength: .5 })`, overlay: true },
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
document.querySelectorAll(".fx").forEach(card => {
  card.querySelector(".replay")?.addEventListener("click", () => handles[card.dataset.fx]?.play());
});
