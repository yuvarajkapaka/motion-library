/* canvasLoop — the 2D-canvas counterpart of shaderCanvas. Sizes a canvas to
   the element, tracks the pointer, pauses off-screen and in hidden tabs, and
   draws one still frame for reduced motion.

   canvasLoop(el, {
     resize(ctx, W, H, dpr) {},          // canvas pixels
     draw(ctx, t, mouse) {},             // t in seconds; mouse { x, y, on } in canvas pixels
     fps: 60,
   })  returns { canvas, destroy() }                                         */
import { pacer } from "./frame-budget.js";

export function canvasLoop(el, { resize, draw, fps = 60, dpr: maxDpr = 2, stillTime = 3 } = {}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", pointerEvents: "none" });
  el.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, maxDpr);
  const mouse = { x: 0, y: 0, on: false };
  let t = reduced ? stillTime : 0, last = 0, running = false, raf = 0, visible = true;

  const doResize = () => {
    canvas.width = Math.max(1, Math.round(el.clientWidth * dpr)); canvas.height = Math.max(1, Math.round(el.clientHeight * dpr));
    resize?.(ctx, canvas.width, canvas.height, dpr); draw(ctx, t, mouse);
  };
  const pace = pacer(fps);
  const frame = now => {
    raf = requestAnimationFrame(frame);
    if (!pace(now)) return;
    t += Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
    draw(ctx, t, mouse);
  };
  const start = () => { if (running || reduced || !visible || document.hidden) return; running = true; last = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  // Tracked on the window and tested against the element's box, so content on top never blocks it.
  const onMove = e => {
    if (!visible) return;
    const b = el.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) { mouse.on = false; return; }
    mouse.x = (e.clientX - b.left) * dpr; mouse.y = (e.clientY - b.top) * dpr; mouse.on = true;
  };
  const onOut = e => { if (!e.relatedTarget) mouse.on = false; };
  if (!reduced) { addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("pointerout", onOut); }
  const ro = new ResizeObserver(doResize); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);
  doResize(); start();
  return { canvas, destroy() { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis);
    removeEventListener("pointermove", onMove); document.removeEventListener("pointerout", onOut); canvas.remove(); } };
}
