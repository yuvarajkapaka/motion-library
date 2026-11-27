/* Flip Grid — filter, shuffle or sort a grid and every item glides to its
   new place (the FLIP technique) instead of jumping. Leaving items shrink
   away; arriving items grow in.

   const g = flipGrid(container, { items: ".item", duration: 600 });
   g.filter(el => el.dataset.tag === "web");   g.filter(() => true);
   g.shuffle();   g.sort((a, b) => a.dataset.year - b.dataset.year);        */
import { reduced, EASE } from "../core/util.js";

export function flipGrid(container, { items = ":scope > *", duration = 600 } = {}) {
  if (getComputedStyle(container).position === "static") container.style.position = "relative";
  const all = () => [...container.querySelectorAll(items)];

  const apply = mutate => {
    const els = all();
    const first = new Map(els.map(e => [e, e.getBoundingClientRect()]));
    const wasShown = new Map(els.map(e => [e, !e.hidden]));
    mutate(els);
    if (reduced()) return;
    const cb = container.getBoundingClientRect();
    els.forEach(e => {
      const shown = !e.hidden, before = wasShown.get(e);
      if (before && !shown) {
        // Keep a leaving item where it was, out of the flow, while it shrinks away.
        const r = first.get(e);
        e.hidden = false;
        Object.assign(e.style, { position: "absolute", left: r.left - cb.left + "px", top: r.top - cb.top + "px", width: r.width + "px", height: r.height + "px", margin: "0", pointerEvents: "none" });
        e.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.85)" }], { duration: duration * .45, easing: EASE.exit })
          .finished.then(() => { e.hidden = true; e.style.cssText = e.dataset.flipCss || ""; }).catch(() => {});
      } else if (!before && shown) {
        e.animate([{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "scale(1)" }], { duration, delay: duration * .2, easing: EASE.arrive, fill: "backwards" });
      } else if (shown) {
        const a = first.get(e), b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
        if (dx || dy) e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration, easing: EASE.arrive });
      }
    });
  };
  all().forEach(e => { e.dataset.flipCss = e.style.cssText; });

  return {
    filter: fn => apply(els => els.forEach(e => { e.hidden = !fn(e); })),
    shuffle: () => apply(els => { const order = els.slice().sort(() => Math.random() - .5); order.forEach(e => container.append(e)); }),
    sort: cmp => apply(els => { els.slice().sort(cmp).forEach(e => container.append(e)); }),
    destroy() {},
  };
}
