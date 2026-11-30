/* Paper Waves — layers of cut paper stacked from the horizon to the front,
   each edge a slow wave of its own, every layer casting a soft shadow on
   the one behind it. A low sun glows in the sky. The cursor lifts the
   paper near it. (canvas 2D)

   paperWaves(el, { from: "#FFC9A8", to: "#2E1846", sky: "#FFF1E6", layers: 7 })   */
import { canvasLoop } from "../core/canvas-loop.js";

const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");

export function paperWaves(el, { from = "#FFC9A8", to = "#2E1846", sky = "#FFF1E6", sun = "#FFE2C6", layers = 7, amplitude = 1, speed = 1 } = {}) {
  let W = 1, H = 1, dpr = 1, cols = [], seeds = [], mx = .5, lift = 0, skyGrad = null;
  return canvasLoop(el, {
    dpr: 1.5,
    resize(ctx, w, h, d) {
      W = w; H = h; dpr = d;
      cols = Array.from({ length: layers }, (_, i) => mix(from, to, Math.pow(i / Math.max(1, layers - 1), .9)));
      seeds = Array.from({ length: layers }, () => [Math.random() * 6.28, Math.random() * 6.28, .75 + Math.random() * .5]);
      skyGrad = ctx.createLinearGradient(0, 0, 0, H * .7); skyGrad.addColorStop(0, sky); skyGrad.addColorStop(1, mix(sky, from, .45));
    },
    draw(ctx, t, m) {
      ctx.shadowColor = "transparent";
      ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(W * .68, H * .3, Math.min(W, H) * .11, 0, 6.29); ctx.fill();
      lift += ((m.on ? 1 : 0) - lift) * .06; if (m.on) mx += (m.x / W - mx) * .1;
      const step = Math.max(5 * dpr, W / 180);
      for (let i = 0; i < layers; i++) {
        const k = i / Math.max(1, layers - 1), base = H * (.36 + k * .56), amp = H * (.045 + k * .03) * amplitude, [a, b, f] = seeds[i];
        ctx.beginPath(); ctx.moveTo(-10, H + 10);
        for (let x = -10; x <= W + step + 10; x += step) {
          const u = x / W;
          let y = base + Math.sin(u * 6.28 * f * 1.1 + t * .32 * (1 + k * .7) * speed + a) * amp * .62 + Math.sin(u * 6.28 * f * 2.6 - t * .2 * speed + b) * amp * .3;
          if (lift > .001) y -= lift * amp * 1.5 * Math.exp(-((u - mx) ** 2) / (.01 + k * .012)) * (.35 + k * .9);   // the cursor lifts nearby paper
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W + 10, H + 10); ctx.closePath();
        ctx.shadowColor = "rgba(25, 8, 35, .32)"; ctx.shadowBlur = 22 * dpr; ctx.shadowOffsetY = -5 * dpr;   // the shadow falls back, onto the layer behind
        ctx.fillStyle = cols[i]; ctx.fill();
      }
      ctx.shadowColor = "transparent";
    },
  });
}
