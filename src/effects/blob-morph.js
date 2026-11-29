/* Blob Morph — an element (an image, a card, a solid shape) cut into a soft
   organic blob that keeps slowly changing shape, like something alive.
   Hover and it gets restless and quicker; it calms when you leave. Uses a
   CSS clip-path, so the content underneath can be anything.

   blobMorph(el, { points: 7, wobble: .16, speed: 1, inset: .06 })           */
import { reduced } from "../core/util.js";

export function blobMorph(el, { points = 7, wobble = .16, speed = 1, inset = .06, excite = 1.8 } = {}) {
  const seeds = Array.from({ length: points }, () => [Math.random() * 6.28, Math.random() * 6.28, .6 + Math.random() * .8]);
  let raf = 0, t = Math.random() * 100, prev = 0, mood = 0, target = 0, visible = false;

  const shape = () => {
    const w = el.clientWidth, h = el.clientHeight, cx = w / 2, cy = h / 2, rx = w * (.5 - inset), ry = h * (.5 - inset);
    const amp = wobble * (1 + mood * (excite - 1));
    const pts = seeds.map(([a, b, f], i) => {                              // each point breathes on its own two rhythms
      const ang = i / points * Math.PI * 2 - Math.PI / 2;
      const r = 1 - amp + amp * (.5 + .25 * Math.sin(t * f + a) + .25 * Math.sin(t * f * 1.7 + b));
      return [cx + Math.cos(ang) * rx * r, cy + Math.sin(ang) * ry * r];
    });
    // A smooth closed curve through the points (Catmull-Rom turned into cubic Béziers).
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < points; i++) {
      const p0 = pts[(i - 1 + points) % points], p1 = pts[i], p2 = pts[(i + 1) % points], p3 = pts[(i + 2) % points];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    el.style.clipPath = `path("${d}Z")`;
  };
  const frame = now => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, prev ? (now - prev) / 1000 : .016); prev = now;
    mood += (target - mood) * Math.min(1, dt * 3);
    t += dt * speed * (.6 + mood * 1.4);
    shape();
  };
  const start = () => { if (!raf && visible && !reduced() && !document.hidden) { prev = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const ro = new ResizeObserver(shape); ro.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);
  const enter = () => { target = 1; }, leave = () => { target = 0; };
  el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
  shape();
  return { destroy() { stop(); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", onVis); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); el.style.clipPath = ""; } };
}
