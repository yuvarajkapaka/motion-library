/* Sakura — cherry blossom petals tumbling through a dusk sky. Each petal
   spins and flips as it falls, at many depths: far ones small and faint,
   near ones large. The cursor is a breeze that blows petals aside. (canvas 2D)

   sakura(el, { sky: ["#241B47", "#F0A9BC"], petals: ["#FFF1F4", "#FF9DB8"], count: 120, wind: .35 })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function sakura(el, { sky = ["#241B47", "#F0A9BC"], petals = ["#FFF1F4", "#FF9DB8"], count = 120, wind = .35, size = 1, speed = 1 } = {}) {
  let list = [], grad = null, glow = null, W = 1, H = 1, dpr = 1, lastT = 0;
  // Two petal sprites, pale and deeper pink, drawn once and reused: a rounded petal with a notch at its tip.
  const sprites = [petals[0], petals[1] || petals[0]].map(c => {
    const s = document.createElement("canvas"); s.width = s.height = 64;
    const g = s.getContext("2d"), f = g.createLinearGradient(0, 6, 0, 60);
    f.addColorStop(0, "#FFFFFF"); f.addColorStop(.3, petals[0]); f.addColorStop(1, c);
    g.fillStyle = f; g.beginPath(); g.moveTo(32, 60);
    g.bezierCurveTo(8, 46, 6, 18, 21, 7); g.quadraticCurveTo(28, 4, 32, 12); g.quadraticCurveTo(36, 4, 43, 7); g.bezierCurveTo(58, 18, 56, 46, 32, 60);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(32, 55); g.quadraticCurveTo(30, 34, 32, 15); g.stroke();
    return s;
  });
  const make = y => {
    const z = Math.pow(Math.random(), 1.7);                                   // most petals are far away
    return { x: Math.random() * W, y: y ?? Math.random() * H, z, s: (7 + z * 20) * dpr * size, vy: (16 + z * 62) * dpr, px: 0, py: 0,
      rot: Math.random() * 6.28, vr: (Math.random() - .5) * 2.4, flip: Math.random() * 6.28, vf: 1.4 + Math.random() * 2.6, sway: Math.random() * 6.28, img: Math.random() < .55 ? 0 : 1 };
  };

  return canvasLoop(el, {
    resize(ctx, w, h, d) {
      W = w; H = h; dpr = d;
      grad = ctx.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, sky[0]); grad.addColorStop(1, sky[1]);
      glow = ctx.createRadialGradient(W * .72, H * .92, 0, W * .72, H * .92, Math.max(W, H) * .65);
      glow.addColorStop(0, "rgba(255,226,206,.38)"); glow.addColorStop(1, "rgba(255,226,206,0)");
      const n = Math.round(count * Math.max(.5, Math.min(1.8, (w * h) / (d * d) / (1200 * 700))));
      list = Array.from({ length: n }, () => make()).sort((a, b) => a.z - b.z);
    },
    draw(ctx, t, m) {
      const dt = t > lastT ? Math.min(.05, t - lastT) : 0; lastT = t;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      const R = 150 * dpr;
      for (const p of list) {
        if (m.on) {                                                         // the breeze: a push away from the cursor
          const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
          if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 1600 * dpr * dt; p.px += dx / d * f; p.py += dy / d * f; p.vr += (Math.random() - .5) * 8 * dt; }
        }
        p.px *= .95; p.py *= .95;
        p.x += (wind * (22 + p.z * 64) * dpr + Math.sin(t * .9 + p.sway) * (12 + p.z * 22) * dpr + p.px) * speed * dt;
        p.y += (p.vy + p.py) * speed * dt;
        p.rot += p.vr * speed * dt; p.flip += p.vf * speed * dt;
        if (p.y - p.s > H) Object.assign(p, make(-p.s), { z: p.z, s: p.s, vy: p.vy });
        if (p.x < -p.s) p.x += W + p.s * 2; else if (p.x > W + p.s) p.x -= W + p.s * 2;
        const c = Math.cos(p.rot), s = Math.sin(p.rot), f = Math.cos(p.flip) * .85 + (Math.cos(p.flip) < 0 ? -.15 : .15);
        ctx.setTransform(c, s, -s * f, c * f, p.x, p.y);
        ctx.globalAlpha = .45 + p.z * .55;
        ctx.drawImage(sprites[p.img], -p.s / 2, -p.s / 2, p.s, p.s);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    },
  });
}
