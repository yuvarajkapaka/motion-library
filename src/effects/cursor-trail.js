/* Cursor Trail — a glowing ribbon follows the cursor, tapering and fading
   behind it, shading from one colour to another. It shrinks back into the
   cursor when you stop.

   cursorTrail(area, { colors: ["#EE4B2B", "#FFD27A"], width: 12, life: .45 })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function cursorTrail(el, { colors = ["#EE4B2B", "#FFD27A"], width = 12, life = .45, glow = true } = {}) {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = hex(colors[0]), B = hex(colors[1] || colors[0]);
  const pts = [];
  let dpr = 1;
  return canvasLoop(el, {
    resize(ctx, w, h, d) { dpr = d; },
    draw(ctx, t, m) {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      const last = pts[pts.length - 1];
      if (m.on && (!last || Math.hypot(m.x - last.x, m.y - last.y) > 1)) pts.push({ x: m.x, y: m.y, t });
      while (pts.length && t - pts[0].t > life) pts.shift();
      if (pts.length < 2) return;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (const pass of glow ? [0, 1] : [1]) {
        ctx.globalCompositeOperation = pass === 0 ? "lighter" : "source-over";
        for (let i = 1; i < pts.length; i++) {
          const p = pts[i - 1], q = pts[i], k = i / (pts.length - 1), age = 1 - (t - q.t) / life;
          const c = A.map((v, j) => Math.round(v + (B[j] - v) * k));
          ctx.strokeStyle = `rgba(${c.join(",")},${pass === 0 ? age * .18 : age})`;
          ctx.lineWidth = width * dpr * Math.max(.05, age) * (pass === 0 ? 3.2 : 1);
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = "source-over";
    },
  });
}
