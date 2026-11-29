/* Iso City — an isometric field of blocks rising and falling in slow
   waves, like a city breathing or a 3D equaliser. Tall blocks warm toward
   the accent colour. Blocks under the cursor lift up and settle back as it
   passes. (canvas 2D)

   isoCity(el, { bg: "#0E0E12", top: "#2A2A33", accent: "#EE4B2B", tile: 64, height: 1 })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function isoCity(el, { bg = "#0E0E12", top = "#2A2A33", accent = "#EE4B2B", tile = 64, height = 1, speed = 1 } = {}) {
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const T0 = hex(top), A = hex(accent);
  const cache = new Map();                                    // colour strings, 25 warmth steps per face
  const shade = (k, f) => { const key = Math.round(k * 24) * 4 + f; let c = cache.get(key);
    if (!c) { const q = Math.round(k * 24) / 24; c = `rgb(${T0.map((v, i) => Math.round((v + (A[i] - v) * q) * f)).join(",")})`; cache.set(key, c); } return c; };
  let W = 1, H = 1, dpr = 1, N = 0, tw = 64, th = 32, lift = null, lastT = 0;

  return canvasLoop(el, {
    resize(ctx, w, h, d) {
      W = w; H = h; dpr = d; tw = tile * d; th = tw / 2;
      N = Math.ceil((W / tw + H / th)) + 4;
      lift = new Float32Array(N * N);
    },
    draw(ctx, t, m) {
      const dt = t > lastT ? Math.min(.05, t - lastT) : 0; lastT = t;
      const T = t * speed, cx = W / 2, cy = H / 2 - (N * th) / 2;
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      let mi = -99, mj = -99;
      if (m.on) {                                               // the cursor in grid coordinates, on the ground plane
        const u = (m.x - cx) / (tw / 2), v = (m.y - cy) / (th / 2);
        mi = (v + u) / 2; mj = (v - u) / 2;
      }
      const hs = th * 2.2 * height;
      for (let s = 0; s < 2 * N - 1; s++) {                     // back to front, one diagonal at a time
        for (let i = Math.max(0, s - N + 1); i <= Math.min(s, N - 1); i++) {
          const j = s - i, sx = cx + (i - j) * tw / 2, sy = cy + (i + j) * th / 2;
          if (sx < -tw || sx > W + tw || sy < -th * 2 || sy > H + hs + th * 2) continue;
          const k = i + j * N;
          const near = m.on ? Math.exp(-((i - mi) ** 2 + (j - mj) ** 2) / 5) : 0;
          lift[k] += (near - lift[k]) * Math.min(1, dt * (near > lift[k] ? 10 : 2.5));
          const wave = .5 + .25 * Math.sin(i * .45 + T * 1.1) + .25 * Math.sin(j * .38 - T * .8 + Math.sin(i * .2 + T * .3));
          const hgt = (.08 + Math.pow(wave, 2.2) * .8 + lift[k] * .9) * hs;
          const warm = Math.min(1, Math.max(0, (hgt / hs - .35) * 1.5));
          const y = sy - hgt;
          ctx.fillStyle = shade(warm, .62);                     // left face
          ctx.beginPath(); ctx.moveTo(sx - tw / 2, y + th / 2); ctx.lineTo(sx, y + th); ctx.lineTo(sx, sy + th); ctx.lineTo(sx - tw / 2, sy + th / 2); ctx.fill();
          ctx.fillStyle = shade(warm, .42);                     // right face
          ctx.beginPath(); ctx.moveTo(sx + tw / 2, y + th / 2); ctx.lineTo(sx, y + th); ctx.lineTo(sx, sy + th); ctx.lineTo(sx + tw / 2, sy + th / 2); ctx.fill();
          ctx.fillStyle = shade(warm, 1);                       // top
          ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + tw / 2, y + th / 2); ctx.lineTo(sx, y + th); ctx.lineTo(sx - tw / 2, y + th / 2); ctx.fill();
        }
      }
    },
  });
}
