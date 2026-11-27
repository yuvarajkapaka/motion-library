/* Stagger — a list, grid or set of cards arrives one item after another:
   each rises a little and sharpens from a soft blur.

   stagger(listEl, { items: ":scope > *", each: 70, distance: 24 })        */
import { inView, reduced, EASE } from "../core/util.js";

export function stagger(el, { items = ":scope > *", each = 70, distance = 24, duration = 900, blur = 6, trigger = "view" } = {}) {
  const kids = [...el.querySelectorAll(items)];
  const play = () => {
    if (reduced()) return;
    kids.forEach((k, i) => k.animate(
      [{ opacity: 0, transform: `translateY(${distance}px)`, filter: `blur(${blur}px)` }, { opacity: 1, transform: "none", filter: "blur(0)" }],
      { duration, delay: i * each, easing: EASE.arrive, fill: "backwards" }));
  };
  if (trigger === "now") play(); else if (!reduced()) {
    kids.forEach(k => { k.style.opacity = 0; });
    inView(el, () => { kids.forEach(k => { k.style.opacity = ""; }); play(); });
  }
  return { play };
}
