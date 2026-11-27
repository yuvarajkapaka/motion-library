/* Text Rise — letters, words or lines rise out of an invisible mask,
   one after another. The classic editorial headline reveal.

   textRise(el, { by: "chars", stagger: 30, duration: 1100, trigger: "view" })
   by: "chars" | "words" | "lines"      trigger: "view" | "now"
   Returns { play() } so you can replay it.                                  */
import { split, inView, reduced, EASE } from "../core/util.js";

export function textRise(el, { by = "chars", stagger = by === "lines" ? 90 : by === "words" ? 50 : 30, duration = 1100, delay = 0, trigger = "view" } = {}) {
  const units = split(el, by);
  const play = () => {
    if (reduced()) return;
    units.forEach((u, i) => u.animate(
      [{ transform: "translateY(105%)", opacity: by === "chars" ? 1 : 0 }, { transform: "translateY(0)", opacity: 1 }],
      { duration, delay: delay + i * stagger, easing: EASE.arrive, fill: "backwards" }));
  };
  if (trigger === "now") play(); else if (!reduced()) {
    units.forEach(u => { u.style.transform = "translateY(105%)"; });
    inView(el, () => { units.forEach(u => { u.style.transform = ""; }); play(); });
  }
  return { play };
}
