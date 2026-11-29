/* Warp Grid — a sheet of grid lines bent by gravity wells, like the
   spacetime diagrams in physics books. Two slow wells wander across it; the
   cursor is a heavy one. The mesh is on springs, so a quick move makes it
   wobble before it settles. Crossings glow where the sheet stretches. (canvas 2D)

   warpGrid(el, { bg: "#0A0A0F", line: "#FFFFFF", accent: "#EE4B2B", gap: 34, pull: 1 })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function warpGrid(el, { bg = "#0A0A0F", line = "#FFFFFF", accent = "#EE4B2B", gap = 34, pull = 1, speed = 1 } = {}) {
  let W = 1, H = 1, dpr = 1, nx = 0, ny = 0, RX, RY, PX, PY, VX, VY, lastT = 0, held = 0;

  return canvasLoop(el, {
    resize(ctx, w, h, d) {
      W = w; H = h; dpr = d;
      const g = gap * d;
      nx = Math.ceil(W / g) + 3; ny = Math.ceil(H / g) + 3;
      const ox = (W - (nx - 1) * g) / 2, oy = (H - (ny - 1) * g) / 2, N = nx * ny;
      RX = new Float32Array(N); RY = new Float32Array(N); PX = new Float32Array(N); PY = new Float32Array(N); VX = new Float32Array(N); VY = new Float32Array(N);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = i + j * nx; RX[k] = PX[k] = ox + i * g; RY[k] = PY[k] = oy + j * g; }
    },
    draw(ctx, t, m) {
      const dt = t > lastT ? Math.min(.033, t - lastT) : 1 / 60; lastT = t;
      held += ((m.on ? 1 : 0) - held) * Math.min(1, dt * 4);
      const T = t * speed, S = Math.min(W, H, 900 * dpr);          // well sizes follow the canvas, so small cards stay calm
      const wells = [
        [W * (.5 + .32 * Math.sin(T * .21)), H * (.5 + .3 * Math.sin(T * .29 + 1.3)), .32 * pull, S * .2],
        [W * (.5 + .36 * Math.cos(T * .17 + 2)), H * (.5 + .28 * Math.cos(T * .23)), .24 * pull, S * .16],
      ];
      if (held > .01) wells.push([m.x, m.y, .55 * pull * held, S * .18]);
      const N = nx * ny;
      for (let k = 0; k < N; k++) {
        let tx = RX[k], ty = RY[k];
        for (const [wx, wy, s, r] of wells) {                     // each well drags points toward it, most strongly up close
          const dx = wx - RX[k], dy = wy - RY[k], f = s * Math.exp(-(dx * dx + dy * dy) / (2 * r * r));
          tx += dx * f; ty += dy * f;
        }
        VX[k] += ((tx - PX[k]) * 70 - VX[k] * 9) * dt; VY[k] += ((ty - PY[k]) * 70 - VY[k] * 9) * dt;
        PX[k] += VX[k] * dt; PY[k] += VY[k] * dt;
      }
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = line; ctx.globalAlpha = .2; ctx.lineWidth = Math.max(1, dpr * .9);
      ctx.beginPath();
      for (let j = 0; j < ny; j++) { ctx.moveTo(PX[j * nx], PY[j * nx]); for (let i = 1; i < nx; i++) ctx.lineTo(PX[i + j * nx], PY[i + j * nx]); }
      for (let i = 0; i < nx; i++) { ctx.moveTo(PX[i], PY[i]); for (let j = 1; j < ny; j++) ctx.lineTo(PX[i + j * nx], PY[i + j * nx]); }
      ctx.stroke();
      ctx.fillStyle = accent; const g = gap * dpr;
      for (let k = 0; k < N; k++) {                               // crossings glow by how far they were pulled
        const off = Math.hypot(PX[k] - RX[k], PY[k] - RY[k]) / g;
        if (off < .15) continue;
        const a = Math.min(1, (off - .15) * 1.2); ctx.globalAlpha = a;
        const r = (1 + a * 2.2) * dpr; ctx.fillRect(PX[k] - r, PY[k] - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
    },
  });
}
