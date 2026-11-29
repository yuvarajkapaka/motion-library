/* Code Rain — columns of glyphs falling at their own speeds, each with a
   bright head and a fading tail; glyphs flicker as they fall. Columns near
   the cursor speed up and take the accent colour. (canvas 2D)

   codeRain(el, { color: "#3CFF8F", head: "#E9FFF1", accent: "#EE4B2B", cell: 18, chars: "01" })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function codeRain(el, { color = "#3CFF8F", head = "#E9FFF1", accent = "#EE4B2B", bg = "#050806", cell = 18, chars = "0123456789ABCDEF<>/{}[]=+*#$%&;:", speed = 1, density = 1 } = {}) {
  const G = [...chars];
  const pick = () => G[(Math.random() * G.length) | 0];
  let cols = [], rows = 0, size = 18, lastT = 0;
  const drop = (y = -Math.random() * rows) => ({ y, v: 6 + Math.random() * 14, len: 6 + ((Math.random() * 22) | 0), boost: 0 });

  return canvasLoop(el, {
    fps: 40,
    resize(ctx, W, H, dpr) {
      size = cell * dpr; rows = Math.ceil(H / size) + 1;
      const n = Math.ceil(W / size);
      cols = Array.from({ length: n }, () => ({ ...drop(Math.random() * rows * 1.4 - rows * .2), on: Math.random() < .55 * density + .2, glyphs: Array.from({ length: rows }, pick) }));
      ctx.font = `600 ${Math.round(size * .86)}px ui-monospace, Consolas, monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
    },
    draw(ctx, t, m) {
      const dt = t > lastT ? Math.min(.05, t - lastT) : 0; lastT = t;
      const { width: W, height: H } = ctx.canvas;
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < cols.length; i++) {
        const c = cols[i], x = i * size + size / 2;
        const near = m.on ? Math.max(0, 1 - Math.abs(m.x - x) / (size * 5)) : 0;
        c.boost += (near - c.boost) * .1;
        if (!c.on && c.boost < .05) { if (Math.random() < dt * .12) Object.assign(c, drop(-Math.random() * 6), { on: true }); continue; }
        c.y += c.v * speed * (1 + c.boost * 1.8) * dt;
        if (c.y - c.len > rows) { Object.assign(c, drop(), { on: Math.random() < .55 * density + .2 }); continue; }
        if (Math.random() < .25) c.glyphs[(Math.random() * rows) | 0] = pick();
        const hy = Math.floor(c.y);
        for (let k = 0; k < c.len; k++) {
          const row = hy - k; if (row < 0 || row >= rows) continue;
          const a = Math.pow(1 - k / c.len, 1.5);
          ctx.globalAlpha = k === 0 ? 1 : a * .9;
          ctx.fillStyle = k === 0 ? head : c.boost > .3 && k < c.len * c.boost ? accent : color;
          ctx.fillText(c.glyphs[row], x, row * size);
        }
      }
      ctx.globalAlpha = 1;
    },
  });
}
