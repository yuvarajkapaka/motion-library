/* ASCII Field — a moving landscape drawn in characters, from light dots to
   dense symbols. Bright spots turn the accent colour; the cursor sends a
   ripple through the text.

   ascii(el, { ink: "#6A6A6A", accent: "#EE4B2B", bg: "#0E0E0E", cell: 14, chars: " .:-=+*#%@" })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function ascii(el, { ink = "#6A6A6A", accent = "#EE4B2B", bg = "#0E0E0E", cell = 14, chars = " .·:-=+*#%@", speed = 1 } = {}) {
  let cols = 0, rows = 0, cw = 0, ch = 0;
  const set = [...chars];
  return canvasLoop(el, {
    fps: 30,
    resize(ctx, W, H, dpr) {
      cw = cell * dpr * .62; ch = cell * dpr;
      cols = Math.ceil(W / cw); rows = Math.ceil(H / ch);
      ctx.font = `600 ${cell * dpr}px ui-monospace, Consolas, monospace`;
      ctx.textBaseline = "top";
    },
    draw(ctx, t, m) {
      t *= speed;
      ctx.fillStyle = bg; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      const hot = [], cold = [];
      const mc = m.x / cw, mr = m.y / ch;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = c * .9, y = r * 1.45;                                 // cells are taller than wide
        let v = Math.sin(x * .11 + t * .6) + Math.sin(y * .09 - t * .45) + Math.sin((x + y) * .06 + t * .3)
              + Math.sin(Math.hypot(x - cols * .45, y - rows * .7) * .12 - t * .9);
        v = Math.tanh(v * .5);                                          // spread across the ramp; peaks stay rare
        if (m.on) { const d = Math.hypot(c - mc, (r - mr) * 1.6); v += Math.max(0, 1 - d / 14) * (.6 + .4 * Math.sin(d * .9 - t * 8)); }
        const k = Math.max(0, Math.min(set.length - 1, Math.floor((v * .5 + .5) * set.length)));
        if (k === 0) continue;
        (k === set.length - 1 ? hot : cold).push(c, r, k);
      }
      ctx.fillStyle = ink;
      for (let i = 0; i < cold.length; i += 3) ctx.fillText(set[cold[i + 2]], cold[i] * cw, cold[i + 1] * ch);
      ctx.fillStyle = accent;
      for (let i = 0; i < hot.length; i += 3) ctx.fillText(set[hot[i + 2]], hot[i] * cw, hot[i + 1] * ch);
    },
  });
}
