/* Scatter Text — letters scatter away from the cursor like startled birds,
   tumbling a little, then spring back into the word when it moves on.

   scatterText(el, { radius: 130, force: 70, spin: 25 })                    */
import { split, reduced, finePointer } from "../core/util.js";

export function scatterText(el, { radius = 130, force = 70, spin = 25, spring = .09, damping = .78 } = {}) {
  const chars = split(el, "chars");
  chars.forEach(c => { c.parentElement.style.overflow = "visible"; c.style.willChange = "transform"; });
  if (reduced() || !finePointer()) return { destroy() {} };
  const st = chars.map(() => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }));
  let home = [], mx = -1e4, my = -1e4, raf = 0;
  const measure = () => { home = chars.map(c => { const b = c.getBoundingClientRect(); return [b.left + b.width / 2 + scrollX, b.top + b.height / 2 + scrollY]; }); };
  const tick = () => {
    let moving = false;
    chars.forEach((c, i) => {
      const s = st[i], [hx, hy] = home[i];
      const dx = hx + s.x - (mx + scrollX), dy = hy + s.y - (my + scrollY), d = Math.hypot(dx, dy);
      if (d < radius && d > .1) { const f = (1 - d / radius) ** 2 * force * .12; s.vx += dx / d * f; s.vy += dy / d * f; s.vr += (dx > 0 ? 1 : -1) * f * spin * .02; }
      s.vx = (s.vx - s.x * spring) * damping; s.vy = (s.vy - s.y * spring) * damping; s.vr = (s.vr - s.r * spring) * damping;
      s.x += s.vx; s.y += s.vy; s.r += s.vr;
      if (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.r) + Math.abs(s.vx) + Math.abs(s.vy) > .05) moving = true;
      c.style.transform = `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px) rotate(${s.r.toFixed(2)}deg)`;
    });
    raf = moving || mx > -1e3 ? requestAnimationFrame(tick) : 0;
  };
  const host = el.closest("[data-scatter-area]") || el;
  const onEnter = () => { if (st.every(s => Math.abs(s.x) + Math.abs(s.y) < .5)) measure(); };
  const onMove = e => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(tick); };
  const onLeave = () => { mx = my = -1e4; };
  measure(); document.fonts?.ready.then(measure);
  host.addEventListener("pointerenter", onEnter); host.addEventListener("pointermove", onMove); host.addEventListener("pointerleave", onLeave);
  return { destroy() { cancelAnimationFrame(raf); host.removeEventListener("pointerenter", onEnter); host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave); } };
}
