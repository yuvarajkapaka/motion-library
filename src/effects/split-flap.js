/* Split-Flap — letters flip through the alphabet and land, like an airport
   departures board. Each tile flips with a short hinge squash.

   splitFlap(el, { trigger: "view" | "now", tile: "#2A2A2A", ink: "#FFFFFF" })  */
import { inView, reduced } from "../core/util.js";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
let styled = false;
const injectCSS = () => {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `
.mx-flap{display:inline-flex;flex-wrap:nowrap;gap:1px;text-transform:uppercase;perspective:400px}
.mx-flap .t{position:relative;display:inline-grid;place-items:center;min-width:.95em;height:1.6em;padding:0 .1em;border-radius:2px;overflow:hidden;background:var(--mx-tile,#2A2A2A);color:var(--mx-ink,#fff);box-shadow:inset 0 -1px 0 rgba(0,0,0,.5)}
.mx-flap .t::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.55)}
.mx-flap .t.sp{background:transparent;box-shadow:none;min-width:.5em}
.mx-flap .t b{font:inherit}
.mx-flap .t.tick b{animation:mx-flip 90ms linear}
@keyframes mx-flip{50%{transform:rotateX(80deg);filter:brightness(.6)}}
@media (prefers-reduced-motion:reduce){.mx-flap .t.tick b{animation:none}}`;
  document.head.append(s);
};

export function splitFlap(el, { trigger = "view", tile, ink, delay = 0, perLetter = 28, flips = 3 } = {}) {
  injectCSS();
  const text = el.textContent.trim();
  el.setAttribute("aria-label", text); el.textContent = ""; el.classList.add("mx-flap");
  if (tile) el.style.setProperty("--mx-tile", tile);
  if (ink) el.style.setProperty("--mx-ink", ink);
  const tiles = [...text.toUpperCase()].map(ch => {
    const t = document.createElement("span"); t.className = "t" + (ch === " " ? " sp" : ""); t.setAttribute("aria-hidden", "true");
    const b = document.createElement("b"); b.textContent = ch === " " ? "" : (reduced() ? ch : ""); t.append(b); el.append(t);
    return { t, b, ch };
  });
  const play = () => {
    if (reduced()) { tiles.forEach(x => { x.b.textContent = x.ch.trim(); }); return; }
    tiles.forEach((x, i) => {
      if (x.ch === " ") return;
      const steps = flips + Math.floor(i * .6) + ((Math.random() * 3) | 0);
      let n = 0;
      const step = () => {
        x.b.textContent = n >= steps ? x.ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        x.t.classList.remove("tick"); void x.t.offsetWidth; x.t.classList.add("tick");
        if (n++ < steps) setTimeout(step, 50);
      };
      setTimeout(step, delay + i * perLetter);
    });
  };
  if (trigger === "now") play(); else inView(el, play);
  return { play };
}
