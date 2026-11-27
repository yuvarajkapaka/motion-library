/* Text Scramble — text decodes from random glyphs into the real words,
   settling left to right. Good for labels, nav items and tech headings.

   textScramble(el, { trigger: "view" | "hover" | "now", duration: 900 })     */
import { inView, reduced } from "../core/util.js";

const GLYPHS = "!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function textScramble(el, { trigger = "view", duration = 900, glyphs = GLYPHS } = {}) {
  const final = el.textContent;
  el.setAttribute("aria-label", final);
  let raf = 0;
  const play = () => {
    if (reduced()) { el.textContent = final; return; }
    cancelAnimationFrame(raf);
    const start = performance.now();
    // each character resolves at its own moment, roughly left to right
    const at = [...final].map((_, i) => (i / final.length) * .7 + Math.random() * .3);
    const tick = now => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = [...final].map((ch, i) => ch === " " || p >= at[i] ? ch : glyphs[(Math.random() * glyphs.length) | 0]).join("");
      if (p < 1) raf = requestAnimationFrame(tick); else el.textContent = final;
    };
    raf = requestAnimationFrame(tick);
  };
  if (trigger === "now") play();
  else if (trigger === "hover") el.addEventListener("pointerenter", play);
  else inView(el, play);
  return { play };
}
