/* 3D Carousel — cards arranged on a ring in 3D space. It turns slowly on its
   own; drag or swipe to spin it, and it glides to a stop. Cards facing away
   dim into the dark.

   carousel3d(el, { items: ":scope > *", speed: 10, tilt: -6 })            */
import { reduced } from "../core/util.js";

export function carousel3d(el, { items = ":scope > *", speed = 10, tilt = -6, friction = .95 } = {}) {
  const cards = [...el.querySelectorAll(items)];
  const n = cards.length, step = 360 / n;
  const ring = document.createElement("div");
  Object.assign(ring.style, { position: "absolute", left: "50%", top: "50%", transformStyle: "preserve-3d", willChange: "transform" });
  Object.assign(el.style, { position: getComputedStyle(el).position === "static" ? "relative" : "", perspective: "1000px", touchAction: "pan-y", cursor: "grab", userSelect: "none" });
  cards.forEach(c => { ring.append(c); Object.assign(c.style, { position: "absolute", backfaceVisibility: "hidden" }); c.querySelectorAll("img, a").forEach(x => x.setAttribute("draggable", "false")); });
  el.append(ring);

  let R = 300, angle = 0, vel = 0, down = false, lastX = 0, lastT = 0, raf = 0, w = 0, h = 0;
  const layout = () => {
    w = cards[0].offsetWidth; h = cards[0].offsetHeight;
    R = Math.round((w / 2) / Math.tan(Math.PI / n) * 1.12);
    cards.forEach((c, i) => { c.style.left = -w / 2 + "px"; c.style.top = -h / 2 + "px"; c.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`; });
  };
  const render = () => {
    ring.style.transform = `translateZ(${-R}px) rotateX(${tilt}deg) rotateY(${angle}deg)`;
    cards.forEach((c, i) => {
      const facing = Math.cos((i * step + angle) * Math.PI / 180);           // 1 = facing you
      c.style.filter = `brightness(${(.35 + .65 * Math.max(0, facing)).toFixed(3)})`;
    });
  };
  let last = 0;
  const tick = now => {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
    if (!down) { vel *= friction; angle += vel + (reduced() ? 0 : speed * dt); }
    render(); raf = requestAnimationFrame(tick);
  };
  const onDown = e => { down = true; lastX = e.clientX; lastT = performance.now(); vel = 0; el.style.cursor = "grabbing"; try { el.setPointerCapture(e.pointerId); } catch {} };
  const onMove = e => { if (!down) return; const now = performance.now(), dx = e.clientX - lastX; angle += dx * .25; vel = dx * .25 * Math.min(1, 16 / Math.max(1, now - lastT)); lastX = e.clientX; lastT = now; };
  const onUp = () => { down = false; el.style.cursor = "grab"; };
  el.addEventListener("pointerdown", onDown); el.addEventListener("pointermove", onMove); el.addEventListener("pointerup", onUp); el.addEventListener("pointercancel", onUp);
  const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); last = 0; if (e.isIntersecting) raf = requestAnimationFrame(tick); }); io.observe(el);
  const ro = new ResizeObserver(() => { layout(); render(); }); ro.observe(el);
  layout(); render();
  return { spin: deg => { vel += deg / 20; }, destroy() { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((t, i) => el.removeEventListener(t, [onDown, onMove, onUp, onUp][i])); } };
}
