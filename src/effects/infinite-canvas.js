/* Infinite Canvas — an endless wall of images you can drag in any
   direction. It glides after you let go, drifts slowly when left alone, and
   pulls back a touch while you drag. Columns are staggered like a mood board.

   infiniteCanvas(el, { images: ["a.webp", "b.webp", …], size: 220, gap: 18, drift: 14 })   */
import { reduced } from "../core/util.js";

export function infiniteCanvas(el, { images = [], size = 220, gap = 18, ratio = 1.25, drift = 14, friction = .93 } = {}) {
  if (!images.length) return { destroy() {} };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(el.style, { overflow: "hidden", touchAction: "none", cursor: "grab", userSelect: "none" });
  const layer = document.createElement("div");
  Object.assign(layer.style, { position: "absolute", inset: "0", willChange: "transform", transformOrigin: "50% 50%" });
  el.append(layer);
  const cw = size + gap, ch = size * ratio + gap, mod = (a, n) => ((a % n) + n) % n;
  let tiles = [], cols = 0, rows = 0;
  const build = () => {
    cols = Math.ceil(el.clientWidth / cw) + 2; rows = Math.ceil(el.clientHeight / ch) + 2;
    layer.textContent = ""; tiles = [];
    for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
      const t = document.createElement("div");
      Object.assign(t.style, { position: "absolute", left: "0", top: "0", width: size + "px", height: size * ratio + "px", borderRadius: "10px", overflow: "hidden", background: "#1d1d1d" });
      const img = document.createElement("img"); img.alt = ""; img.draggable = false; img.decoding = "async";
      Object.assign(img.style, { width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" });
      t.append(img); layer.append(t); tiles.push({ t, img, a, b, key: "" });
    }
  };
  let ox = 0, oy = 0, vx = 0, vy = 0, down = false, lx = 0, ly = 0, zoom = 1, raf = 0, last = 0;
  const render = () => {
    const base = Math.floor(-ox / cw) - 1;
    for (const tile of tiles) {
      const cx = base + tile.a, shift = mod(cx, 2) ? ch / 2 : 0;
      const cy = Math.floor((-oy - shift) / ch) - 1 + tile.b;
      tile.t.style.transform = `translate3d(${(cx * cw + ox).toFixed(1)}px, ${(cy * ch + oy + shift).toFixed(1)}px, 0)`;
      const key = cx + ":" + cy;
      if (tile.key !== key) { tile.key = key; tile.img.src = images[mod(cx * 3 + cy * 5 + (cx * cy) % 7, images.length)]; }
    }
    layer.style.transform = `scale(${zoom.toFixed(4)})`;
  };
  const tick = now => {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
    if (!down) { vx *= friction; vy *= friction; ox += vx; oy += vy; if (!reduced() && Math.hypot(vx, vy) < 1) { ox -= drift * dt; oy -= drift * .6 * dt; } }
    zoom += ((down ? .95 : 1) - zoom) * .12;
    render(); raf = requestAnimationFrame(tick);
  };
  const onDown = e => { down = true; lx = e.clientX; ly = e.clientY; vx = vy = 0; el.style.cursor = "grabbing"; try { el.setPointerCapture(e.pointerId); } catch {} };
  const onMove = e => { if (!down) return; const dx = e.clientX - lx, dy = e.clientY - ly; ox += dx; oy += dy; vx = dx; vy = dy; lx = e.clientX; ly = e.clientY; };
  const onUp = () => { down = false; el.style.cursor = "grab"; if (reduced()) vx = vy = 0; };
  el.addEventListener("pointerdown", onDown); el.addEventListener("pointermove", onMove); el.addEventListener("pointerup", onUp); el.addEventListener("pointercancel", onUp);
  const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); last = 0; if (e.isIntersecting) raf = requestAnimationFrame(tick); }); io.observe(el);
  const ro = new ResizeObserver(() => { build(); render(); }); ro.observe(el);
  return { destroy() { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); layer.remove(); ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((t, i) => el.removeEventListener(t, [onDown, onMove, onUp, onUp][i])); } };
}
