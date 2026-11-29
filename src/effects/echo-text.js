/* Echo Text — coloured copies of a word trail behind it, each a beat
   later than the one before, like a stack of prints sliding apart. They
   follow the cursor around the word, drift in a slow orbit when idle, and
   fold back in behind it.

   echoText(el, { copies: 5, colors: ["#EE4B2B", "#FFB199", "#7A5CFF"], spread: .25, idle: true })   */
import { reduced } from "../core/util.js";

export function echoText(el, { copies = 5, colors = ["#EE4B2B", "#FF9A62", "#FFD27A", "#7A5CFF", "#35D6F0"], spread = .25, max = 70, lag = .14, idle = true, area } = {}) {
  if (reduced()) return { destroy() {} };
  const zone = area || el.parentElement;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
  const text = el.textContent;
  const front = document.createElement("span");
  front.style.cssText = "position:relative;z-index:1"; front.textContent = text;
  el.textContent = ""; el.append(front);
  const layers = Array.from({ length: copies }, (_, i) => {
    const s = document.createElement("span");
    s.setAttribute("aria-hidden", "true"); s.textContent = text;
    s.style.cssText = `position:absolute;left:0;top:0;width:100%;color:${colors[i % colors.length]};pointer-events:none;will-change:transform;opacity:${1 - i / (copies + 1) * .5}`;
    return s;
  });
  [...layers].reverse().forEach(s => el.insertBefore(s, front));   // the nearest copy sits just behind the word
  const pos = layers.map(() => ({ x: 0, y: 0 }));
  let tx = 0, ty = 0, on = false, raf = 0, prev = 0, t = 0, visible = true;

  const frame = now => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, prev ? (now - prev) / 1000 : 0); prev = now; t += dt;
    let gx = tx, gy = ty;
    if (!on && idle) { gx = Math.cos(t * 1.2) * 22; gy = Math.sin(t * 1.5) * 12; }
    else if (!on) { gx = 0; gy = 0; }
    pos.forEach((p, i) => {
      // copy i heads for its share of the offset; the further out, the later it arrives
      const f = (i + 1) / copies, k = lag * (1 - i / (copies + 1));
      p.x += (gx * f - p.x) * k; p.y += (gy * f - p.y) * k;
      layers[i].style.transform = `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px)`;
    });
  };
  const onMove = e => {
    const z = zone.getBoundingClientRect();
    if (e.clientX < z.left || e.clientX > z.right || e.clientY < z.top || e.clientY > z.bottom) { on = false; return; }
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * spread, dy = (e.clientY - (r.top + r.height / 2)) * spread, d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, max / d);
    tx = -dx * k; ty = -dy * k; on = true;          // copies fall away from the cursor
  };
  const start = () => { if (!raf && visible && !document.hidden) { prev = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);
  const onOut = e => { if (!e.relatedTarget) on = false; };   // pointer left the window
  addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("pointerout", onOut);
  start();
  return { destroy() { stop(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); removeEventListener("pointermove", onMove); document.removeEventListener("pointerout", onOut); el.textContent = text; } };
}
