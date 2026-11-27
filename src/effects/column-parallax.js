/* Column Parallax — a gallery of image columns that slide at different
   speeds and in opposite directions as the page scrolls, like a wall of
   posters on moving rails.

   columnParallax(el, { columns: ":scope > *", speeds: [-1, .8, -.6, 1.1], distance: 180 })   */
import { reduced } from "../core/util.js";

export function columnParallax(el, { columns = ":scope > *", speeds = [-1, .8, -.6, 1.1], distance = 180 } = {}) {
  const cols = [...el.querySelectorAll(columns)];
  if (reduced()) return { destroy() {} };
  cols.forEach(c => { c.style.willChange = "transform"; });
  let raf = 0, visible = false;
  const update = () => {
    raf = 0;
    const b = el.getBoundingClientRect();
    const p = ((b.top + b.height / 2) - innerHeight / 2) / (innerHeight / 2 + b.height / 2);   // -1 … 1 as it passes
    cols.forEach((c, i) => { c.style.transform = `translate3d(0, ${(p * distance * speeds[i % speeds.length]).toFixed(1)}px, 0)`; });
  };
  const onScroll = () => { if (visible && !raf) raf = requestAnimationFrame(update); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; onScroll(); }, { rootMargin: "200px 0px" });
  io.observe(el);
  addEventListener("scroll", onScroll, { passive: true });
  update();
  return { destroy() { io.disconnect(); removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); } };
}
