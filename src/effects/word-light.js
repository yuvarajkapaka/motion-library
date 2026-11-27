/* Word Light — a paragraph's words light up one by one as you scroll
   through it, as if the page were reading itself to you. Scroll back and
   they dim again. Tied directly to scroll position.

   wordLight(el, { from: .14, start: .85, end: .45 })
   start/end = where the paragraph's top/bottom must reach in the viewport (0 top .. 1 bottom). */
import { split, reduced } from "../core/util.js";

export function wordLight(el, { from = .14, start = .85, end = .45 } = {}) {
  const words = split(el, "words");
  if (reduced()) return { destroy() {} };
  words.forEach(w => { w.style.transition = "opacity .25s linear"; w.style.opacity = from; });
  let raf = 0, last = -1;
  const update = () => {
    raf = 0;
    const r = el.getBoundingClientRect(), vh = innerHeight;
    const a = vh * start - r.top, b = (vh * start - vh * end) + r.height;     // progress window
    const p = Math.max(0, Math.min(1, a / b));
    const lit = Math.round(p * words.length);
    if (lit === last) return; last = lit;
    words.forEach((w, i) => { w.style.opacity = i < lit ? 1 : from; });
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
  update();
  return { destroy() { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); } };
}
