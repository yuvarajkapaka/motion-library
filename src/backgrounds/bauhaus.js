/* Bauhaus — a grid of bold geometric tiles in primary colours: quarter
   circles, half moons, rings, corner triangles and bars. Every moment a few
   tiles turn a quarter or swap their shape; the tile under the cursor
   turns as you pass. (canvas 2D)

   bauhaus(el, { colors: ["#D7261E", "#1F4E9C", "#F2B705", "#111111"], paper: "#F1EBDD", tiles: 7 })   */
import { canvasLoop } from "../core/canvas-loop.js";

const ease = x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const pick = a => a[Math.floor(Math.random() * a.length)];

export function bauhaus(el, { colors = ["#D7261E", "#1F4E9C", "#F2B705", "#111111"], paper = "#F1EBDD", tiles = 7, every = .7, speed = 1 } = {}) {
  let W = 1, H = 1, size = 1, cols = 1, rows = 1, cells = [], next = 0, lastHover = -1;
  const paint = c => {
    c.bg = Math.random() < .5 ? paper : pick(colors);
    do c.fg = pick([...colors, paper]); while (c.fg === c.bg);
    c.shape = Math.floor(Math.random() * 6);
    return c;
  };
  const turn = (c, t) => { c.from = c.to; c.to += Math.PI / 2 * (Math.random() < .5 ? 1 : -1); c.t0 = t; };
  const swap = (c, t) => { c.swapAt = t; c.swapped = false; };

  // Each shape is drawn in a unit tile centred on 0,0 (-.5 to .5).
  const shape = (ctx, c) => {
    ctx.fillStyle = c.fg; ctx.beginPath();
    switch (c.shape) {
      case 0: ctx.moveTo(-.5, -.5); ctx.arc(-.5, -.5, 1, 0, Math.PI / 2); ctx.closePath(); break;               // quarter circle
      case 1: ctx.arc(0, .5, .5, Math.PI, 0); ctx.closePath(); break;                                          // half moon
      case 2: ctx.arc(0, 0, .4, 0, 6.29); ctx.fill(); ctx.fillStyle = c.bg; ctx.beginPath(); ctx.arc(0, 0, .19, 0, 6.29); break;   // ring
      case 3: ctx.moveTo(-.5, -.5); ctx.lineTo(.5, -.5); ctx.lineTo(-.5, .5); ctx.closePath(); break;           // corner triangle
      case 4: ctx.rect(-.5, -.5, 1, .25); ctx.rect(-.5, -.0, 1, .25); break;                                   // bars
      default: ctx.arc(0, 0, .3, 0, 6.29); ctx.moveTo(.5, .5); ctx.arc(.5, .5, .5, Math.PI, Math.PI * 1.5); ctx.closePath();   // dot and corner
    }
    ctx.fill();
  };

  return canvasLoop(el, {
    resize(ctx, w, h) {
      W = w; H = h; size = Math.ceil(w / tiles); cols = tiles; rows = Math.ceil(h / size) + 1;
      cells = Array.from({ length: cols * rows }, () => paint({ from: 0, to: Math.floor(Math.random() * 4) * Math.PI / 2, t0: -9, swapAt: -9, swapped: true }));
      cells.forEach(c => { c.from = c.to; });
    },
    draw(ctx, t, m) {
      if (t > next) {                                                       // a couple of tiles change every beat
        next = t + every / speed;
        for (let k = 0; k < 2; k++) { const c = pick(cells); Math.random() < .68 ? turn(c, t) : swap(c, t); }
      }
      if (m.on) {
        const i = Math.floor(m.y / size) * cols + Math.floor(m.x / size);
        if (i !== lastHover && cells[i]) { lastHover = i; turn(cells[i], t); }
      } else lastHover = -1;
      const oy = (H - rows * size) / 2 + size / 2;
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const c = cells[r * cols + q], x = q * size, y = oy + r * size - size / 2;
        const k = Math.min(1, (t - c.t0) * speed / .7), a = c.from + (c.to - c.from) * ease(k);
        let sc = 1;
        const s = (t - c.swapAt) * speed / .7;                                // shrink away, repaint, grow back
        if (s < 1) { if (s > .5 && !c.swapped) { c.swapped = true; const bg = c.bg; paint(c); c.bg = bg; if (c.fg === bg) c.fg = pick(colors.filter(x => x !== bg)); } sc = ease(Math.abs(1 - s * 2)); }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = c.bg; ctx.fillRect(x, y, size + 1, size + 1);
        if (sc < .01) continue;
        const cs = Math.cos(a) * size * sc, sn = Math.sin(a) * size * sc;
        ctx.setTransform(cs, sn, -sn, cs, x + size / 2, y + size / 2);
        ctx.save(); ctx.beginPath(); ctx.rect(-.5, -.5, 1, 1); ctx.clip(); shape(ctx, c); ctx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    },
  });
}
