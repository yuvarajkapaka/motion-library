/* Marquee — an endless band of content. It drifts on its own, speeds up
   with your scroll speed, flips direction when you scroll back, and leans
   (skews) with the speed, springing back when you stop.

   <div class="band"><span>Selected work</span><em>four products</em></div>
   marquee(document.querySelector(".band"), { speed: 60, gap: 40 })           */
import { reduced } from "../core/util.js";

export function marquee(el, { speed = 60, gap = 40, scrollBoost = 1, lean = true } = {}) {
  const track = document.createElement("div");
  track.style.cssText = `display:inline-flex;align-items:baseline;gap:${gap}px;white-space:nowrap;will-change:transform;padding-right:${gap}px`;
  track.setAttribute("aria-hidden", "true");
  const label = el.textContent.trim().replace(/\s+/g, " ");
  while (el.firstChild) track.append(el.firstChild);
  el.setAttribute("aria-label", label); el.setAttribute("role", "marquee");
  el.style.overflow = "hidden"; el.style.whiteSpace = "nowrap";
  el.append(track);
  // Repeat the content until it's at least two screens wide, so the loop never shows a gap.
  const unit = [...track.childNodes].map(n => n.cloneNode(true));
  while (track.scrollWidth < el.clientWidth * 2 + 200) unit.forEach(n => track.append(n.cloneNode(true)));
  let w = track.scrollWidth / 2;
  [...track.childNodes].forEach(n => track.append(n.cloneNode(true)));   // second copy for seamless wrap
  w = track.scrollWidth / 2;

  if (reduced()) return { destroy() {} };
  // The scroll position is read in a scroll listener, never inside the frame loop: reading it there
  // forces a layout every frame while anything else on the page is changing.
  let sy = scrollY;
  const onScroll = () => { sy = scrollY; };
  addEventListener("scroll", onScroll, { passive: true });
  let x = 0, skew = 0, v = 0, lastY = sy, prev = 0, raf = 0, dir = -1;
  const tick = now => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - (prev || now)) / 1000, .05); prev = now;
    const dy = sy - lastY; lastY = sy;
    v += (dy / Math.max(dt, .001) - v) * .1;               // smoothed scroll speed (px/s)
    if (Math.abs(v) > 30) dir = v > 0 ? -1 : 1;              // scroll direction steers the band
    x += dir * (speed + Math.abs(v) * .25 * scrollBoost) * dt;
    x = ((x % w) + w) % w - w;
    if (lean) skew += (Math.max(-12, Math.min(12, -v * .006)) - skew) * .12;
    track.style.transform = `translate3d(${x}px,0,0) skewX(${skew}deg)`;
  };
  let on = false;
  const start = () => { if (on || document.hidden) return; on = true; prev = 0; lastY = sy; raf = requestAnimationFrame(tick); };
  const stop = () => { on = false; cancelAnimationFrame(raf); };
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "100px 0px" }); io.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);
  const ro = new ResizeObserver(() => { w = track.scrollWidth / 2; }); ro.observe(el);
  return { destroy() { stop(); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", onVis); removeEventListener("scroll", onScroll); } };
}
