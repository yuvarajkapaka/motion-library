/* Text Scramble — text decodes from random glyphs into the real words,
   settling left to right. Good for labels, nav items and tech headings.
   Works per grapheme, so scripts with joined letters (Telugu, Hindi, emoji)
   resolve whole syllables; pass glyphs in the same script for a translation feel.

   textScramble(el, { trigger: "view" | "hover" | "now", duration: 900, glyphs: "..." })     */
import { inView, reduced } from "../core/util.js";

const GLYPHS = "!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
let seg;   // made on first use: creating a Segmenter loads locale data, so it stays off the page-load path
const graphemes = s => {
  if (seg === undefined) seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  return seg ? [...seg.segment(s)].map(x => x.segment) : [...s];
};

export function textScramble(el, { trigger = "view", duration = 900, glyphs = GLYPHS } = {}) {
  const final = el.textContent;
  const parts = graphemes(final), pool = graphemes(glyphs);
  el.setAttribute("aria-label", final);
  let raf = 0;
  const play = () => {
    if (reduced()) { el.textContent = final; return; }
    cancelAnimationFrame(raf);
    const start = performance.now();
    // each character resolves at its own moment, roughly left to right
    const at = parts.map((_, i) => (i / parts.length) * .7 + Math.random() * .3);
    const tick = now => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = parts.map((ch, i) => /\s/.test(ch) || p >= at[i] ? ch : pool[(Math.random() * pool.length) | 0]).join("");
      if (p < 1) raf = requestAnimationFrame(tick); else el.textContent = final;
    };
    raf = requestAnimationFrame(tick);
  };
  if (trigger === "now") play();
  else if (trigger === "hover") el.addEventListener("pointerenter", play);
  else inView(el, play);
  return { play };
}
