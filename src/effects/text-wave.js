/* Text Wave — on hover, a wave runs through the letters: each one hops up
   and settles, one after another. Playful but quick, so it suits links,
   buttons and short headings.

   textWave(el, { height: .35, stagger: 28 })                                */
import { split, reduced } from "../core/util.js";

export function textWave(el, { height = .35, stagger = 28, duration = 620, trigger = "hover" } = {}) {
  const chars = split(el, "chars");
  // split() masks each char for rise effects; a wave needs to leave the mask, so open it up.
  chars.forEach(c => { c.parentElement.style.overflow = "visible"; });
  const play = () => {
    if (reduced()) return;
    chars.forEach((c, i) => c.animate(
      [{ transform: "translateY(0)" }, { transform: `translateY(-${height}em)`, offset: .35 }, { transform: "translateY(0)" }],
      { duration, delay: i * stagger, easing: "cubic-bezier(.3,.7,.4,1)" }));
  };
  let busy = 0;
  const onEnter = () => { const now = performance.now(); if (now - busy < duration * .6) return; busy = now; play(); };
  if (trigger === "hover") el.addEventListener("pointerenter", onEnter); else play();
  return { play, destroy() { el.removeEventListener("pointerenter", onEnter); } };
}
