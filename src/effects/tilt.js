/* Tilt — a card tilts in 3D toward the cursor with a soft glare sweeping
   across it, then eases flat when the cursor leaves.

   tilt(card, { max: 10, glare: true, scale: 1.02 })                        */
import { reduced, finePointer } from "../core/util.js";

export function tilt(el, { max = 10, glare = true, scale = 1.02, perspective = 900 } = {}) {
  if (reduced() || !finePointer()) return { destroy() {} };
  el.style.transformStyle = "preserve-3d";
  el.style.willChange = "transform";
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  let shine = null;
  if (glare) {
    shine = document.createElement("span"); shine.setAttribute("aria-hidden", "true");
    shine.style.cssText = "position:absolute;inset:0;pointer-events:none;border-radius:inherit;opacity:0;transition:opacity .4s;mix-blend-mode:soft-light;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.75),transparent 55%)";
    el.append(shine);
  }
  let rx = 0, ry = 0, trx = 0, try_ = 0, s = 1, ts = 1, raf = 0;
  const loop = () => {
    rx += (trx - rx) * .12; ry += (try_ - ry) * .12; s += (ts - s) * .12;
    el.style.transform = `perspective(${perspective}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
    raf = Math.abs(trx - rx) + Math.abs(try_ - ry) + Math.abs(ts - s) > .01 ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const onMove = e => {
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    try_ = (x - .5) * 2 * max; trx = (.5 - y) * 2 * max; ts = scale;
    if (shine) { shine.style.setProperty("--gx", x * 100 + "%"); shine.style.setProperty("--gy", y * 100 + "%"); shine.style.opacity = 1; }
    kick();
  };
  const onLeave = () => { trx = 0; try_ = 0; ts = 1; if (shine) shine.style.opacity = 0; kick(); };
  el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave);
  return { destroy() { el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); cancelAnimationFrame(raf); shine?.remove(); el.style.transform = ""; } };
}
