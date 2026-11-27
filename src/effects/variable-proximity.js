/* Variable Proximity — letters near the cursor swell in weight and width,
   using a variable font's axes. Letters ease back as the cursor leaves.
   Needs a variable font (Archivo, Roboto Flex, Inter Tight, Anybody…).

   variableProximity(el, { from: { wght: 300, wdth: 100 }, to: { wght: 900, wdth: 62 }, radius: 160 })   */
import { split, reduced, finePointer } from "../core/util.js";

export function variableProximity(el, { from = { wght: 300, wdth: 100 }, to = { wght: 900, wdth: 62 }, radius = 160, ease = .18 } = {}) {
  const chars = split(el, "chars");
  const axes = Object.keys(from);
  const css = vals => axes.map(a => `"${a}" ${vals[a].toFixed(1)}`).join(", ");
  chars.forEach(c => { c.parentElement.style.overflow = "visible"; c.style.fontVariationSettings = css(from); });
  if (reduced() || !finePointer()) return { destroy() {} };

  const state = chars.map(() => 0);           // 0 = at "from", 1 = at "to"
  let centres = [], mx = -1e4, my = -1e4, raf = 0;
  const measure = () => { centres = chars.map(c => { const b = c.getBoundingClientRect(); return [b.left + b.width / 2 + scrollX, b.top + b.height / 2 + scrollY]; }); };
  const tick = () => {
    let moving = false;
    chars.forEach((c, i) => {
      const [x, y] = centres[i], d = Math.hypot(mx + scrollX - x, my + scrollY - y);
      const target = Math.max(0, 1 - d / radius) ** 1.4;
      const v = state[i] + (target - state[i]) * ease;
      if (Math.abs(v - state[i]) > .002) moving = true;
      state[i] = v;
      const vals = {}; axes.forEach(a => vals[a] = from[a] + (to[a] - from[a]) * v);
      c.style.fontVariationSettings = css(vals);
    });
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const onMove = e => { mx = e.clientX; my = e.clientY; kick(); };
  const onLeave = () => { mx = my = -1e4; kick(); };
  const host = el.closest("[data-proximity-area]") || el;
  // Measure with every letter at rest so positions don't feed back into themselves.
  measure();
  document.fonts?.ready.then(measure);                       // web fonts change letter positions
  const onEnter = () => { if (state.every(v => v < .01)) measure(); };
  const ro = new ResizeObserver(measure); ro.observe(el);
  host.addEventListener("pointerenter", onEnter);
  host.addEventListener("pointermove", onMove); host.addEventListener("pointerleave", onLeave);
  return { destroy() { ro.disconnect(); cancelAnimationFrame(raf); host.removeEventListener("pointerenter", onEnter); host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave); } };
}
