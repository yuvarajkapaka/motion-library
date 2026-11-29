/* Pixel Grid — a field of small squares that breathe in a slow wave, with
   random cells sparkling. The cursor lights the squares it passes, leaving
   a trail that cools back into the grid. (canvas 2D)

   pixelGrid(el, { off: "#1A1A1A", on: "#EE4B2B", bg: "#0E0E0E", cell: 16, gap: 3 })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function pixelGrid(el, { off = "#1C1C1C", on = "#EE4B2B", bg = "#0E0E0E", cell = 16, gap = 3, radius = 90, sparkle = 1, speed = 1 } = {}) {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = hex(off), B = hex(on), STEPS = 24;
  const shades = Array.from({ length: STEPS }, (_, i) => { const k = i / (STEPS - 1); return `rgb(${A.map((a, j) => Math.round(a + (B[j] - a) * k)).join(",")})`; });
  let cols = 0, rows = 0, step = 16, sq = 12, heat = new Float32Array(0), lastT = 0, buckets = [];

  return canvasLoop(el, {
    resize(ctx, W, H, dpr) {
      step = (cell + gap) * dpr; sq = cell * dpr;
      cols = Math.ceil(W / step) + 1; rows = Math.ceil(H / step) + 1;
      heat = new Float32Array(cols * rows);
      buckets = Array.from({ length: STEPS }, () => []);
    },
    draw(ctx, t, m) {
      const dt = t > lastT ? Math.min(.05, t - lastT) : 0; lastT = t;
      const { width: W, height: H } = ctx.canvas;
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const R = radius * (step / (cell + gap)), cool = Math.exp(-dt * 1.6);
      for (let k = 0; k < sparkle * cols * rows * dt * .02; k++) heat[(Math.random() * heat.length) | 0] = .55 + Math.random() * .45;
      buckets.forEach(b => (b.length = 0));
      const tt = t * speed;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = y * cols + x, cx = x * step + sq / 2, cy = y * step + sq / 2;
        if (m.on) { const d = Math.hypot(cx - m.x, cy - m.y); if (d < R) heat[i] = Math.max(heat[i], 1 - d / R); }
        heat[i] *= cool;
        const wave = .5 + .5 * Math.sin(x * .22 + tt * .9) * Math.sin(y * .19 - tt * .6 + x * .05);
        const v = Math.max(heat[i], wave * wave * .22);
        buckets[Math.min(STEPS - 1, (v * STEPS) | 0)].push(x * step, y * step);
      }
      buckets.forEach((b, k) => {
        if (!b.length) return;
        ctx.fillStyle = shades[k]; ctx.beginPath();
        for (let j = 0; j < b.length; j += 2) ctx.rect(b[j], b[j + 1], sq, sq);
        ctx.fill();
      });
    },
  });
}
