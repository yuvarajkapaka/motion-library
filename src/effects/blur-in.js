/* Blur In — words come into focus one after another: from soft and
   slightly low to sharp and in place. A calmer cousin of Text Rise.

   blurIn(el, { by: "words", blur: 12, stagger: 55 })                       */
import { split, inView, reduced, EASE } from "../core/util.js";

export function blurIn(el, { by = "words", blur = 12, stagger = 55, duration = 900, trigger = "view" } = {}) {
  const units = split(el, by);
  if (by === "chars") units.forEach(u => { u.parentElement.style.overflow = "visible"; });
  const play = () => {
    if (reduced()) return;
    units.forEach((u, i) => u.animate(
      [{ opacity: 0, filter: `blur(${blur}px)`, transform: "translateY(.25em)" }, { opacity: 1, filter: "blur(0)", transform: "none" }],
      { duration, delay: i * stagger, easing: EASE.arrive, fill: "backwards" }));
  };
  let stop = () => {};
  if (trigger === "view" && !reduced()) {
    units.forEach(u => { u.style.opacity = "0"; });
    stop = inView(el, () => { units.forEach(u => { u.style.opacity = ""; }); play(); });
  } else if (trigger === "now") play();
  return { play, destroy() { stop(); } };
}
