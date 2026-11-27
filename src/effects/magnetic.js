/* Magnetic — a button or link leans toward the cursor as it approaches and
   springs back with a little overshoot when the cursor leaves.

   magnetic(document.querySelector(".cta"), { strength: .35 })              */
import { reduced, finePointer } from "../core/util.js";

export function magnetic(el, { strength = .35, inner = .15 } = {}) {
  if (reduced() || !finePointer()) return { destroy() {} };
  const child = el.firstElementChild;
  let x = 0, y = 0, tx = 0, ty = 0, vx = 0, vy = 0, raf = 0;
  const loop = () => {
    // spring: stiff enough to follow, damped so it settles with one small overshoot
    vx += (tx - x) * .16; vy += (ty - y) * .16; vx *= .74; vy *= .74; x += vx; y += vy;
    el.style.transform = `translate(${x}px, ${y}px)`;
    if (child) child.style.transform = `translate(${x * inner / strength}px, ${y * inner / strength}px)`;
    raf = Math.abs(vx) + Math.abs(vy) + Math.abs(tx - x) + Math.abs(ty - y) > .05 ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const onMove = e => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left - r.width / 2) * strength; ty = (e.clientY - r.top - r.height / 2) * strength; kick(); };
  const onLeave = () => { tx = 0; ty = 0; kick(); };
  el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave);
  return { destroy() { el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); cancelAnimationFrame(raf); el.style.transform = ""; } };
}
