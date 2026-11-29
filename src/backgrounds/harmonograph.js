/* Harmonograph — a pen on two swinging pendulums draws looping, slowly
   shrinking figures in light, like a long-exposure photograph. When one
   figure has wound down a new one begins with fresh ratios and the old one
   fades away. Moving the cursor detunes the pendulums, so the figure twists
   under it. (canvas 2D)

   harmonograph(el, { bg: "#0B0A10", colors: ["#EE4B2B", "#FFD27A"], decay: 1, width: 1.2 })   */
import { canvasLoop } from "../core/canvas-loop.js";
import { reduced } from "../core/util.js";

const RATIOS = [[2, 3], [3, 4], [1, 2], [3, 5], [2, 5], [4, 5], [1, 3], [5, 6]];
const TAIL = 20, BUCKET = .5;              // how much of the curve stays lit (pendulum time), drawn in batches

export function harmonograph(el, { bg = "#0B0A10", colors = ["#EE4B2B", "#FFD27A"], decay = 1, width = 1.2, speed = 1 } = {}) {
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const C0 = hex(colors[0]), C1 = hex(colors[1] || colors[0]);
  let W = 1, H = 1, dpr = 1, lastT = 0, figs = [], mx = 0, my = 0;

  const seed = () => {
    const [a, b] = RATIOS[Math.random() * RATIOS.length | 0], f = 2 + Math.random() * .6;
    return { fx: [a * f, b * f + (Math.random() - .5) * .02], fy: [b * f, a * f + (Math.random() - .5) * .02],
      ph: Array.from({ length: 4 }, () => Math.random() * 6.283), d: (.045 + Math.random() * .03) * decay, rot: Math.random() * 6.283, s: 0, fade: 1 };
  };
  const pos = (P, tt) => {
    const e = Math.exp(-P.d * tt), R = Math.min(W, H) * .5, dx = 1 + mx * .006, dy = 1 + my * .006;
    const x = (Math.sin(P.fx[0] * dx * tt + P.ph[0]) * .6 + Math.sin(P.fx[1] * tt + P.ph[1]) * .4) * e;
    const y = (Math.sin(P.fy[0] * dy * tt + P.ph[2]) * .6 + Math.sin(P.fy[1] * tt + P.ph[3]) * .4) * e;
    const c = Math.cos(P.rot + tt * .01), sn = Math.sin(P.rot + tt * .01);
    return [W / 2 + (x * c - y * sn) * R, H / 2 + (x * sn + y * c) * R];
  };
  // The curve is a pure function of time, so each frame redraws its recent stretch with the oldest part
  // dimmest. Nothing accumulates on the canvas, so no faded ghost strokes are left behind.
  const paint = (ctx, P, tail) => {
    const from = Math.max(0, P.s - tail);
    for (let b = from; b < P.s; b += BUCKET) {
      const end = Math.min(P.s, b + BUCKET), age = (P.s - end) / tail, e = Math.exp(-P.d * b), k = .5 + .5 * Math.sin(b * .35);
      const a = Math.pow(1 - age, 1.6) * (.18 + .62 * e) * P.fade;
      if (a < .01) continue;
      ctx.strokeStyle = `rgba(${C0.map((v, i) => Math.round(v + (C1[i] - v) * k)).join(",")},${a.toFixed(3)})`;
      ctx.beginPath(); let [x, y] = pos(P, b); ctx.moveTo(x, y);
      for (let tt = b + .015; tt <= end + .001; tt += .015) { [x, y] = pos(P, tt); ctx.lineTo(x, y); }
      ctx.stroke();
    }
  };

  return canvasLoop(el, {
    resize(ctx, w, h, d) {
      W = w; H = h; dpr = d;
      if (!figs.length) { figs = [seed()]; if (reduced()) figs[0].s = 40; }   // reduced motion: one finished figure
    },
    draw(ctx, t, m) {
      const dt = t > lastT ? Math.min(.05, t - lastT) : 0; lastT = t;
      mx += ((m.on ? (m.x / W - .5) * 2 : 0) - mx) * .03; my += ((m.on ? (m.y / H - .5) * 2 : 0) - my) * .03;
      const cur = figs[figs.length - 1];
      cur.s += dt * 2.4 * speed;
      if (Math.exp(-cur.d * cur.s) < .08) figs.push(seed());
      figs.forEach(f => { if (f !== figs[figs.length - 1]) f.fade -= dt * .5; });
      figs = figs.filter(f => f.fade > 0);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = width * dpr; ctx.lineCap = ctx.lineJoin = "round"; ctx.globalCompositeOperation = "lighter";
      figs.forEach(f => paint(ctx, f, dt ? TAIL : f.s));
      ctx.globalCompositeOperation = "source-over";
    },
  });
}
