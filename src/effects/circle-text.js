/* Circle Text — a line of text set around a ring that turns slowly, the
   badge you see beside "scroll down" and on studio sites. It spins faster
   while the page scrolls and while hovered, then eases back.

   circleText(el, { speed: 14, hover: 3, scroll: 1, radius })
   speed is seconds per turn. Size the element with CSS (it is a square).   */
import { reduced } from "../core/util.js";

const graphemes = s => (typeof Intl !== "undefined" && Intl.Segmenter
  ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map(g => g.segment) : [...s]);

export function circleText(el, { speed = 14, hover = 3, scroll = 1, radius } = {}) {
  const text = el.textContent.trim().replace(/\s+/g, " ");
  el.setAttribute("aria-label", text); el.textContent = "";
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const ring = document.createElement("span");
  ring.setAttribute("aria-hidden", "true");
  ring.style.cssText = "position:absolute;inset:0;display:block;will-change:transform";
  const chars = graphemes(text.endsWith("·") || text.endsWith("•") ? text + " " : text + " · ");
  const spans = chars.map(ch => {
    const s = document.createElement("span"); s.textContent = ch;
    s.style.cssText = "position:absolute;left:50%;top:50%;white-space:pre;line-height:1";
    ring.append(s); return s;
  });
  el.append(ring);
  const layout = () => {
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    const R = radius ?? Math.max(10, el.clientWidth / 2 - fs * .6);
    spans.forEach((s, i) => { s.style.transform = `translate(-50%, -50%) rotate(${(i / spans.length) * 360}deg) translateY(${-R}px)`; });
  };
  layout();
  const ro = new ResizeObserver(layout); ro.observe(el);
  if (reduced()) return { destroy() { ro.disconnect(); } };

  let angle = 0, boost = 0, target = 0, hovering = false, lastY = scrollY, prev = 0, raf = 0, visible = true;
  const frame = now => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, prev ? (now - prev) / 1000 : 0); prev = now;
    const v = Math.abs(scrollY - lastY); lastY = scrollY;
    target = (hovering ? hover - 1 : 0) + Math.min(6, v * .15 * scroll);
    boost += (target - boost) * Math.min(1, dt * 4);
    angle = (angle + 360 / speed * (1 + boost) * dt) % 360;
    ring.style.transform = `rotate(${angle}deg)`;
  };
  const start = () => { if (!raf && visible && !document.hidden) { prev = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);
  const enter = () => { hovering = true; }, leave = () => { hovering = false; };
  el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
  start();
  return { destroy() { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); } };
}
