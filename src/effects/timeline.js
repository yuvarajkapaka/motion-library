/* Timeline — a vertical line that fills as you scroll; each entry lights
   its dot and slides in the moment the fill reaches it. For histories,
   roadmaps, changelogs and "how it works" steps.

   timeline(el, { items: "[data-item]", line: .6, color: "#EE4B2B", x: 11 })
   Entries get .is-active once reached; style their dots with that.
   x is where the line sits, in px from the left of el.                     */
import { reduced, EASE, onScrollFrame } from "../core/util.js";

export function timeline(el, { items = "[data-item]", line = .6, color = "#EE4B2B", track = "rgba(255,255,255,.14)", x = 11, width = 2, dot = 14 } = {}) {
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const rail = document.createElement("div"), fill = document.createElement("div");
  rail.setAttribute("aria-hidden", "true");
  rail.style.cssText = `position:absolute;top:0;bottom:0;left:${x - width / 2}px;width:${width}px;background:${track};border-radius:${width}px;pointer-events:none`;
  fill.style.cssText = `position:absolute;inset:0;background:${color};border-radius:inherit;transform-origin:top;transform:scaleY(0)`;
  rail.append(fill); el.prepend(rail);
  const list = [...el.querySelectorAll(items)];
  const seen = new WeakSet(), still = reduced();
  if (!still) list.forEach(it => { it.style.opacity = "0"; });

  const update = () => {
    const r = el.getBoundingClientRect(), reach = innerHeight * line - r.top;
    const tops = list.map(it => it.getBoundingClientRect().top);   // read all, then write
    const p = Math.min(1, Math.max(0, reach / r.height));
    fill.style.transform = `scaleY(${still ? 1 : p})`;
    list.forEach((it, i) => {
      const at = tops[i] - r.top + dot;
      const on = still || reach >= at;
      it.classList.toggle("is-active", on);
      if (on && !seen.has(it)) {
        seen.add(it); it.style.opacity = "";
        if (!still) it.animate([{ opacity: 0, transform: "translateX(28px)" }, { opacity: 1, transform: "none" }], { duration: 800, easing: EASE.arrive });
      }
    });
  };
  const stop = onScrollFrame(el, update);
  return { update, destroy() { stop(); rail.remove(); list.forEach(it => { it.style.opacity = ""; }); } };
}
