/* Murmuration — a flock of starlings at dusk. Each bird only keeps its
   distance, matches its neighbours and drifts toward them, and the flock
   pours and folds across the sky as one. The cursor is a hawk: they split
   around it. (canvas 2D, a few hundred birds)

   murmuration(el, { sky: ["#F6C49A", "#5B4A7A"], bird: "#1A1420", count: 420 })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function murmuration(el, { sky = ["#F6C49A", "#5B4A7A"], bird = "#1A1420", count = 420, speed = 1, size = 1 } = {}) {
  let n = 0, X, Y, VX, VY, head, next, cols = 1, rows = 1, cell = 40, W = 1, H = 1, dpr = 1, grad = null, lastT = 0;

  return canvasLoop(el, {
    resize(ctx, w, h, d) {
      W = w; H = h; dpr = d; cell = 34 * d;
      grad = ctx.createLinearGradient(0, H, 0, 0); grad.addColorStop(0, sky[0]); grad.addColorStop(1, sky[1]);
      n = Math.round(count * Math.max(.45, Math.min(1.6, (w * h) / (d * d) / (1200 * 700))));
      X = new Float32Array(n); Y = new Float32Array(n); VX = new Float32Array(n); VY = new Float32Array(n); next = new Int32Array(n);
      for (let i = 0; i < n; i++) {                                     // start as one loose cloud
        const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * Math.min(W, H) * .25;
        X[i] = W * .5 + Math.cos(a) * r * 1.6; Y[i] = H * .45 + Math.sin(a) * r;
        VX[i] = 90 * d; VY[i] = (Math.random() - .5) * 40 * d;
      }
      cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1; head = new Int32Array(cols * rows);
    },
    draw(ctx, t, m) {
      const dt = t > lastT ? Math.min(.033, t - lastT) : 0; lastT = t;
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      const maxV = 150 * dpr * speed, minV = 75 * dpr * speed, sepR = 13 * dpr * size, R2 = cell * cell;
      const ax0 = W * (.5 + .3 * Math.sin(t * .13)), ay0 = H * (.45 + .22 * Math.sin(t * .21 + 1));   // a wandering point the flock circles
      const hawk = 150 * dpr;
      head.fill(-1);
      for (let i = 0; i < n; i++) {
        const c = Math.min(cols - 1, Math.max(0, X[i] / cell | 0)) + Math.min(rows - 1, Math.max(0, Y[i] / cell | 0)) * cols;
        next[i] = head[c]; head[c] = i;
      }
      if (dt) for (let i = 0; i < n; i++) {
        const x = X[i], y = Y[i], cx = x / cell | 0, cy = y / cell | 0;
        let sx = 0, sy = 0, avx = 0, avy = 0, apx = 0, apy = 0, k = 0;
        for (let gy = cy - 1; gy <= cy + 1; gy++) {
          if (gy < 0 || gy >= rows) continue;
          for (let gx = cx - 1; gx <= cx + 1; gx++) {
            if (gx < 0 || gx >= cols) continue;
            for (let j = head[gx + gy * cols]; j !== -1 && k < 14; j = next[j]) {
              if (j === i) continue;
              const dx = X[j] - x, dy = Y[j] - y, d2 = dx * dx + dy * dy;
              if (d2 > R2) continue;
              k++; avx += VX[j]; avy += VY[j]; apx += dx; apy += dy;
              if (d2 < sepR * sepR) { const dd = Math.sqrt(d2) || 1, f = (sepR - dd) / sepR / dd; sx -= dx * f; sy -= dy * f; }
            }
          }
        }
        let ax = 0, ay = 0;
        if (k) { ax += (avx / k - VX[i]) * 1.8 + apx / k * 2.4; ay += (avy / k - VY[i]) * 1.8 + apy / k * 2.4; }
        ax += sx * 900 * dpr; ay += sy * 900 * dpr;
        ax += (ax0 - x) * .35; ay += (ay0 - y) * .45;
        const mg = 60 * dpr;                                             // turn back softly at the edges
        if (x < mg) ax += (mg - x) * 6; else if (x > W - mg) ax -= (x - W + mg) * 6;
        if (y < mg) ay += (mg - y) * 6; else if (y > H - mg) ay -= (y - H + mg) * 6;
        if (m.on) { const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy); if (d < hawk && d > 1) { const f = (1 - d / hawk) * 3200 * dpr / d; ax += dx * f; ay += dy * f; } }
        let vx = VX[i] + ax * dt, vy = VY[i] + ay * dt;
        const v = Math.hypot(vx, vy) || 1, cl = Math.min(maxV, Math.max(minV, v)) / v;
        VX[i] = vx * cl; VY[i] = vy * cl;
      }
      ctx.strokeStyle = bird; ctx.lineCap = "round"; ctx.lineWidth = 1.7 * dpr * size;
      ctx.beginPath();
      const len = 3.4 * dpr * size / maxV;
      for (let i = 0; i < n; i++) {
        X[i] += VX[i] * dt; Y[i] += VY[i] * dt;
        ctx.moveTo(X[i] - VX[i] * len, Y[i] - VY[i] * len); ctx.lineTo(X[i] + VX[i] * len, Y[i] + VY[i] * len);
      }
      ctx.stroke();
    },
  });
}
