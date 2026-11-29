/* Skew on Scroll — images and blocks lean with your scroll speed and spring
   back upright when you stop, so fast scrolling feels physical.

   skewScroll(document.querySelectorAll(".work img"), { max: 8, strength: .9 })   */
import { reduced } from "../core/util.js";

export function skewScroll(targets, { max = 8, strength = 1, scale = true } = {}) {
  const els = targets instanceof Element ? [targets] : [...targets];
  if (reduced() || !els.length) return { destroy() {} };
  els.forEach(el => { el.style.willChange = "transform"; el.style.transformOrigin = "center"; });
  // The loop runs only while the page scrolls and the lean springs back, then sleeps.
  let last = scrollY, v = 0, skew = 0, raf = 0, prev = 0;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - (prev || now)) / 1000, .05) || .016; prev = now;
    const dy = scrollY - last; last = scrollY;
    v += (dy / dt - v) * .2;                                            // px per second, smoothed
    const target = Math.max(-max, Math.min(max, v * .004 * strength));
    skew += (target - skew) * .1;
    const s = scale ? 1 - Math.min(Math.abs(skew) / max, 1) * .03 : 1;
    if (Math.abs(skew) < .01 && Math.abs(target) < .01) {
      cancelAnimationFrame(raf); raf = 0; v = 0; skew = 0;
      els.forEach(el => { el.style.transform = ""; }); return;
    }
    els.forEach(el => { el.style.transform = `skewY(${skew}deg) scale(${s})`; });
  };
  const onScroll = () => { if (!raf) { prev = 0; raf = requestAnimationFrame(loop); } };
  addEventListener("scroll", onScroll, { passive: true });
  return { destroy() { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); els.forEach(el => { el.style.transform = ""; }); } };
}
