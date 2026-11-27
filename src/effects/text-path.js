/* Text Path — a line of text riding along a curve. It slides as the page
   scrolls ("scroll"), or drifts on its own forever ("loop").

   Markup:
     <svg viewBox="0 0 1000 300"><path id="curve" d="M0,200 C250,0 750,400 1000,120" fill="none"/>
       <text><textPath href="#curve">Your words here</textPath></text></svg>

   textPath(svg, { mode: "scroll", from: 0, to: -60, repeat: 3 })            */
import { reduced } from "../core/util.js";

export function textPath(svg, { mode = "scroll", from = 0, to = -60, repeat = 3, gap = "  ·  ", speed = 4 } = {}) {
  const tp = svg.querySelector("textPath");
  const base = tp.textContent.trim();
  svg.setAttribute("aria-label", base); svg.setAttribute("role", "img");
  tp.textContent = Array(repeat).fill(base).join(gap) + gap;           // enough text to keep the curve covered
  const set = pct => tp.setAttribute("startOffset", pct.toFixed(2) + "%");
  if (reduced()) { set(from); return { destroy() {} }; }

  let raf = 0, visible = false, offset = from, last = 0;
  const onScroll = () => {
    if (!visible || raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const b = svg.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - b.top) / (innerHeight + b.height)));
      set(from + (to - from) * p);
    });
  };
  const loop = now => {
    raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
    offset -= speed * dt; if (offset < to) offset = from;                 // wraps where the repeated text lines up
    set(offset);
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (mode === "loop") { cancelAnimationFrame(raf); raf = 0; last = 0; if (visible) raf = requestAnimationFrame(loop); }
    else onScroll();
  });
  io.observe(svg);
  if (mode === "scroll") addEventListener("scroll", onScroll, { passive: true });
  return { destroy() { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); tp.textContent = base; } };
}
