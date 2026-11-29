/* Stickers — things you can pick up and throw around: they lift and tilt
   while held, swing with the way you drag, glide on after you let go and
   bounce off the edges of their area. The last one grabbed comes to the
   top. Arrow keys nudge the focused sticker.

   stickers(area, { items: "[data-sticker]", friction: .9, tilt: .5 })
   Place each sticker with CSS (absolute left/top); a data-rotate="-8"
   attribute gives it a resting angle.                                      */
import { reduced } from "../core/util.js";

export function stickers(area, { items = "[data-sticker]", friction = .9, tilt = .5, bounce = .55 } = {}) {
  if (getComputedStyle(area).position === "static") area.style.position = "relative";
  let z = 10, raf = 0, prev = 0;
  const still = reduced();
  const S = [...area.querySelectorAll(items)].map(el => {
    el.style.touchAction = "none"; el.style.cursor = "grab"; el.style.userSelect = "none";
    if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
    el.querySelectorAll("img").forEach(i => { i.draggable = false; });
    const s = { el, x: 0, y: 0, vx: 0, vy: 0, base: +(el.dataset.rotate || 0), rot: 0, lift: 0, held: false, px: 0, py: 0, ox: 0, oy: 0 };
    s.rot = s.base;
    return s;
  });
  const bounds = s => ({ minX: -s.el.offsetLeft, minY: -s.el.offsetTop, maxX: area.clientWidth - s.el.offsetLeft - s.el.offsetWidth, maxY: area.clientHeight - s.el.offsetTop - s.el.offsetHeight });
  const paint = s => { s.el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) rotate(${s.rot.toFixed(2)}deg) scale(${1 + s.lift * .08})`;
    s.el.style.filter = s.lift > .01 ? `drop-shadow(0 ${(4 + s.lift * 18).toFixed(1)}px ${(8 + s.lift * 22).toFixed(1)}px rgba(0,0,0,${(.25 + s.lift * .2).toFixed(2)}))` : ""; };
  const frame = now => {
    const dt = Math.min(.033, prev ? (now - prev) / 1000 : .016); prev = now;
    let busy = false;
    for (const s of S) {
      const b = bounds(s);
      if (!s.held) {
        s.x += s.vx * dt; s.y += s.vy * dt;
        const k = Math.pow(friction, dt * 60); s.vx *= k; s.vy *= k;
        if (s.x < b.minX) { s.x = b.minX; s.vx = Math.abs(s.vx) * bounce; } else if (s.x > b.maxX) { s.x = b.maxX; s.vx = -Math.abs(s.vx) * bounce; }
        if (s.y < b.minY) { s.y = b.minY; s.vy = Math.abs(s.vy) * bounce; } else if (s.y > b.maxY) { s.y = b.maxY; s.vy = -Math.abs(s.vy) * bounce; }
      }
      const lean = s.base + Math.max(-28, Math.min(28, s.vx * .02 * tilt * 2));
      s.rot += (lean - s.rot) * .14; s.lift += ((s.held ? 1 : 0) - s.lift) * .2;
      paint(s);
      if (s.held || Math.abs(s.vx) + Math.abs(s.vy) > 4 || Math.abs(lean - s.rot) > .05 || Math.abs((s.held ? 1 : 0) - s.lift) > .01) busy = true;
    }
    raf = busy ? requestAnimationFrame(frame) : 0; if (!busy) prev = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const down = e => {
    const s = S.find(s => s.el === e.currentTarget); if (!s || e.button > 0) return;
    e.preventDefault(); s.el.setPointerCapture(e.pointerId); s.el.focus({ preventScroll: true });
    s.held = true; s.el.style.zIndex = ++z; s.el.style.cursor = "grabbing";
    s.ox = e.clientX - s.x; s.oy = e.clientY - s.y; s.px = e.clientX; s.py = e.clientY; s.t = performance.now(); s.vx = s.vy = 0;
    kick();
  };
  const move = e => {
    const s = S.find(s => s.el === e.currentTarget); if (!s?.held) return;
    const now = performance.now(), dt = Math.max(1, now - s.t) / 1000, b = bounds(s);
    s.x = Math.max(b.minX, Math.min(b.maxX, e.clientX - s.ox)); s.y = Math.max(b.minY, Math.min(b.maxY, e.clientY - s.oy));
    s.vx = s.vx * .6 + (e.clientX - s.px) / dt * .4; s.vy = s.vy * .6 + (e.clientY - s.py) / dt * .4;   // smoothed throw speed
    s.px = e.clientX; s.py = e.clientY; s.t = now;
  };
  const up = e => {
    const s = S.find(s => s.el === e.currentTarget); if (!s?.held) return;
    s.held = false; s.el.style.cursor = "grab";
    if (performance.now() - s.t > 80 || still) { s.vx = 0; s.vy = 0; }   // paused before letting go: no throw
    kick();
  };
  const key = e => {
    const s = S.find(s => s.el === e.currentTarget), d = e.shiftKey ? 40 : 12;
    const m = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
    if (!s || !m) return; e.preventDefault();
    const b = bounds(s); s.x = Math.max(b.minX, Math.min(b.maxX, s.x + m[0])); s.y = Math.max(b.minY, Math.min(b.maxY, s.y + m[1])); s.el.style.zIndex = ++z; kick();
  };
  const ev = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["keydown", key]];
  S.forEach(s => { ev.forEach(([n, f]) => s.el.addEventListener(n, f)); paint(s); });
  return { destroy() { cancelAnimationFrame(raf); S.forEach(s => { ev.forEach(([n, f]) => s.el.removeEventListener(n, f)); s.el.style.transform = s.el.style.filter = ""; }); } };
}
