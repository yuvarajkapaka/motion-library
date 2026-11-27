/* Parallax — layers move at different speeds, so a flat scene gains depth.
   Give children data-depth (0 = still, 1 = full movement, negative = opposite).
   Driven by the pointer, by scroll, or both.

   <div class="scene"><img data-depth=".2"><img data-depth=".6"><h2 data-depth="1">…</h2></div>
   parallax(scene, { pointer: 30, scroll: 120 })   // max movement in px     */
import { reduced } from "../core/util.js";

export function parallax(el, { pointer = 30, scroll = 0 } = {}) {
  const layers = [...el.querySelectorAll("[data-depth]")].map(n => ({ n, d: parseFloat(n.dataset.depth) || 0 }));
  if (reduced() || !layers.length) return { destroy() {} };
  layers.forEach(l => { l.n.style.willChange = "transform"; });
  let px = 0, py = 0, tpx = 0, tpy = 0, sy = 0, raf = 0, on = false;
  const loop = () => {
    px += (tpx - px) * .08; py += (tpy - py) * .08;
    if (scroll) { const r = el.getBoundingClientRect(); sy = ((r.top + r.height / 2) / innerHeight - .5) * -2; }   // -1 .. 1 across the viewport
    layers.forEach(({ n, d }) => { n.style.transform = `translate3d(${px * pointer * d}px, ${(py * pointer + sy * scroll) * d}px, 0)`; });
    raf = requestAnimationFrame(loop);
  };
  const onMove = e => { const r = el.getBoundingClientRect(); tpx = ((e.clientX - r.left) / r.width - .5) * -2; tpy = ((e.clientY - r.top) / r.height - .5) * -2; };
  const onLeave = () => { tpx = 0; tpy = 0; };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(loop); } else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); } });
  io.observe(el);
  if (pointer) { el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave); }
  return { destroy() { io.disconnect(); cancelAnimationFrame(raf); el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); } };
}
