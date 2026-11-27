/* Circuit — a circuit board of fine traces with pulses of light racing
   along them; pads flash as pulses arrive. Near the cursor, new pulses
   fire from the closest traces. Good for tech and AI products.

   circuit(el, { trace: "#2A2A2A", pulse: "#EE4B2B", head: "#FFD2C4", grid: 22 })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function circuit(el, { trace = "#2A2A2A", pulse = "#EE4B2B", head = "#FFE3D8", bg = "#0E0E0E", grid = 22, density = 1, pulses = 1 } = {}) {
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  let paths = [], live = [], flashes = [], layer = null, g = 22, dpr = 1, lastSpawn = 0, lastT = 0;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(",");
  const P = rgb(pulse), H = rgb(head);
  const spawn = path => ({ path: path ?? paths[(Math.random() * paths.length) | 0], s: 0, v: 5 + Math.random() * 7 });

  const build = (W, Hh) => {
    g = grid * dpr;
    const cols = Math.floor(W / g) + 1, rows = Math.floor(Hh / g) + 1, used = new Uint8Array(cols * rows);
    paths = [];
    for (let k = 0; k < cols * rows * .3 * density; k++) {
      let x = (Math.random() * cols) | 0, y = (Math.random() * rows) | 0;
      if (used[y * cols + x]) continue;
      let dir = ((Math.random() * 4) | 0) * 2;                    // start straight, then bend by 45°
      const pts = [[x, y]]; used[y * cols + x] = 1;
      const len = 4 + ((Math.random() * 16) | 0);
      for (let s = 0; s < len; s++) {
        if (Math.random() < .22) dir = (dir + (Math.random() < .5 ? 1 : 7)) % 8;
        const nx = x + DIRS[dir][0], ny = y + DIRS[dir][1];
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || used[ny * cols + nx]) break;
        x = nx; y = ny; used[y * cols + x] = 1; pts.push([x, y]);
      }
      if (pts.length >= 4) paths.push(pts);
    }
    layer = document.createElement("canvas"); layer.width = W; layer.height = Hh;
    const c = layer.getContext("2d");
    c.fillStyle = bg; c.fillRect(0, 0, W, Hh);
    c.strokeStyle = trace; c.lineWidth = 1.2 * dpr; c.lineJoin = "round";
    for (const p of paths) { c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a * g, b * g) : c.moveTo(a * g, b * g)); c.stroke(); }
    c.fillStyle = bg;
    for (const p of paths) for (const [a, b] of [p[0], p[p.length - 1]]) { c.beginPath(); c.arc(a * g, b * g, 2.6 * dpr, 0, 6.283); c.fill(); c.stroke(); }
    live = Array.from({ length: Math.round(paths.length * .22 * pulses) }, () => { const s = spawn(); s.s = Math.random() * (s.path.length - 1); return s; });
  };
  const at = (p, s) => { const i = Math.min(p.length - 2, Math.floor(s)), f = s - i; return [(p[i][0] + (p[i + 1][0] - p[i][0]) * f) * g, (p[i][1] + (p[i + 1][1] - p[i][1]) * f) * g]; };

  return canvasLoop(el, {
    resize(ctx, W, Hh, d) { dpr = d; build(W, Hh); },
    draw(ctx, t, m) {
      const dt = Math.min(.05, t - lastT); lastT = t;
      if (layer) ctx.drawImage(layer, 0, 0);
      if (m.on && t - lastSpawn > .12 && paths.length) {        // fire from the trace nearest the cursor
        lastSpawn = t;
        let best = null, bd = Infinity;
        for (const p of paths) { const d = Math.hypot(p[0][0] * g - m.x, p[0][1] * g - m.y); if (d < bd) { bd = d; best = p; } }
        if (best && bd < 160 * dpr) live.push(spawn(best));
      }
      ctx.lineCap = "round";
      ctx.globalCompositeOperation = "lighter";
      for (let i = live.length - 1; i >= 0; i--) {
        const L = live[i], p = L.path, end = p.length - 1;
        L.s += L.v * dt;
        if (L.s >= end) { flashes.push({ x: p[end][0] * g, y: p[end][1] * g, t }); live.splice(i, 1); if (live.length < paths.length * .22 * pulses) live.push(spawn()); continue; }
        const tail = 3, steps = 10;
        for (let k = 0; k < steps; k++) {
          const s0 = Math.max(0, L.s - tail * (1 - k / steps)), s1 = Math.max(0, L.s - tail * (1 - (k + 1) / steps));
          const [x0, y0] = at(p, s0), [x1, y1] = at(p, s1);
          ctx.strokeStyle = `rgba(${P},${((k + 1) / steps) * .9})`; ctx.lineWidth = 1.8 * dpr;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }
        const [hx, hy] = at(p, L.s);
        ctx.fillStyle = `rgba(${P},.18)`; ctx.beginPath(); ctx.arc(hx, hy, 7 * dpr, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgb(${H})`; ctx.beginPath(); ctx.arc(hx, hy, 1.9 * dpr, 0, 6.283); ctx.fill();
      }
      flashes = flashes.filter(f => t - f.t < .6);
      for (const f of flashes) { const k = 1 - (t - f.t) / .6; ctx.fillStyle = `rgba(${P},${k * .5})`; ctx.beginPath(); ctx.arc(f.x, f.y, (3 + 9 * (1 - k)) * dpr, 0, 6.283); ctx.fill(); }
      ctx.globalCompositeOperation = "source-over";
    },
  });
}
