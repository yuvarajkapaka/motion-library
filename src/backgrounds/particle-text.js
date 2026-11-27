/* Particle Text — thousands of particles fly in and assemble into a word,
   hold, burst apart and re-form as the next word. The cursor pushes them
   aside like sand. Great for a hero with your name in it.

   particleText(el, { words: ["Motion", "Library"], colors: ["#EE4B2B", "#FFB199"],
                      font: '"Archivo", sans-serif', weight: 900, stretch: "extra-condensed" })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function particleText(el, { words = ["Motion", "Library"], colors = ["#EE4B2B", "#FFD2C4"], bg = "#0E0E0E", font = '"Archivo", "Arial Narrow", sans-serif',
  weight = 900, stretch = "extra-condensed", uppercase = true, gap = 3.5, size = .62, hold = 3.4, dot = 1.9, trails = true, radius = 90 } = {}) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BUCKETS = 10;
  const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`; };
  const shades = Array.from({ length: BUCKETS }, (_, i) => mix(colors[0], colors[1] || colors[0], i / (BUCKETS - 1)));
  let W = 1, H = 1, dpr = 1, targets = [], parts = [], word = 0, clock = 0, lastT = 0;

  // Draw a word on a hidden canvas and keep one point per `gap` pixels of ink.
  const sample = text => {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d", { willReadFrequently: true });
    const str = uppercase ? text.toUpperCase() : text;
    let fs = H * size;
    const setFont = () => { x.font = `${weight} ${stretch} ${fs}px ${font}`; if ("fontStretch" in x) x.fontStretch = stretch; };
    setFont();
    while (x.measureText(str).width > W * .84 && fs > 10) { fs *= .95; setFont(); }
    x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
    x.fillText(str, W / 2, H / 2 + fs * .04);
    const data = x.getImageData(0, 0, W, H).data, step = Math.max(2, Math.round(gap * dpr)), out = [];
    for (let y = 0; y < H; y += step) for (let xx = 0; xx < W; xx += step) if (data[(y * W + xx) * 4 + 3] > 128) out.push(xx + (Math.random() - .5) * step * .7, y + (Math.random() - .5) * step * .7);
    return out;
  };
  const assign = burst => {
    const t = targets[word % targets.length]; if (!t || !t.length) return;
    const n = t.length / 2;
    parts.forEach((p, i) => {
      const j = i < n ? i : Math.floor(Math.random() * n);         // spare particles double up on random points
      p.tx = t[j * 2] + (i < n ? 0 : (Math.random() - .5) * dpr * 2); p.ty = t[j * 2 + 1];
      p.b = Math.min(BUCKETS - 1, Math.floor(p.tx / W * BUCKETS));
      if (burst) { const a = Math.random() * 6.283, s = (2 + Math.random() * 6) * dpr; p.vx += Math.cos(a) * s; p.vy += Math.sin(a) * s; }
      if (still) { p.x = p.tx; p.y = p.ty; }
    });
  };
  const build = () => {
    targets = words.map(sample);
    // Shuffle each word's points so particles travel in a scattered, organic way.
    targets = targets.map(t => { const idx = [...Array(t.length / 2).keys()].sort(() => Math.random() - .5); return idx.flatMap(i => [t[i * 2], t[i * 2 + 1]]); });
    const need = Math.max(...targets.map(t => t.length / 2), 1);
    while (parts.length < need) parts.push({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, tx: 0, ty: 0, b: 0, ph: Math.random() * 6.283 });
    parts.length = need;
    assign(false);
  };
  document.fonts?.load(`${weight} 80px ${font}`).then(() => { if (W > 1) build(); });

  return canvasLoop(el, {
    resize(ctx, w, h, d) { W = w; H = h; dpr = d; build(); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); },
    draw(ctx, t, m) {
      const dt = Math.min(.05, t - lastT); lastT = t; clock += dt;
      if (words.length > 1 && clock > hold) { clock = 0; word++; assign(true); }
      ctx.fillStyle = bg; ctx.globalAlpha = trails && !still ? .32 : 1; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      const R = radius * dpr, R2 = R * R, s = dot * dpr;
      const byShade = shades.map(() => []);
      for (const p of parts) {
        if (!still) {
          const sx = Math.sin(t * 1.7 + p.ph) * .9 * dpr, sy = Math.cos(t * 1.3 + p.ph * 1.7) * .9 * dpr;   // a gentle shimmer at rest
          p.vx = (p.vx + (p.tx + sx - p.x) * .045) * .84; p.vy = (p.vy + (p.ty + sy - p.y) * .045) * .84;
          if (m.on) { const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
            if (d2 < R2 && d2 > 1) { const f = (1 - d2 / R2) * 7 * dpr / Math.sqrt(d2); p.vx += dx * f; p.vy += dy * f; } }
          p.x += p.vx; p.y += p.vy;
        }
        byShade[p.b].push(p);
      }
      byShade.forEach((list, i) => { ctx.fillStyle = shades[i]; for (const p of list) ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s); });
    },
  });
}
