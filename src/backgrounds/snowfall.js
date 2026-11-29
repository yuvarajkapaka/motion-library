/* Snowfall — flakes at three depths drifting down a night sky; near ones
   are large soft bokeh, far ones tiny and slow. They sway, and the cursor
   sets the wind: left of centre blows left, right blows right. (canvas 2D)

   snowfall(el, { sky: ["#0B1426", "#2A3B5C"], flake: "#FFFFFF", count: 220, wind: .2 })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function snowfall(el, { sky = ["#0B1426", "#2B3C5E"], flake = "#FFFFFF", count = 220, wind = .2, size = 1, speed = 1 } = {}) {
  let flakes = [], grad = null, W = 1, H = 1, dpr = 1, lastT = 0, windNow = wind;
  // One soft sprite, scaled per flake: cheaper than drawing gradients every frame.
  const sprite = document.createElement("canvas"); sprite.width = sprite.height = 64;
  const s = sprite.getContext("2d"), g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, flake); g.addColorStop(.35, flake); g.addColorStop(1, "transparent");
  s.fillStyle = g; s.fillRect(0, 0, 64, 64);
  const make = (y = Math.random() * H) => {
    const z = Math.pow(Math.random(), 1.8);                               // most flakes are far away
    return { x: Math.random() * W, y, z, r: (1.2 + z * 7) * dpr * size, vy: (14 + z * 70) * dpr, sway: Math.random() * 6.28, sf: .5 + Math.random() };
  };

  return canvasLoop(el, {
    resize(ctx, w, h, d) {
      W = w; H = h; dpr = d;
      grad = ctx.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, sky[0]); grad.addColorStop(1, sky[1]);
      const n = Math.round(count * Math.max(.5, Math.min(1.8, (w * h) / (d * d) / (1200 * 700))));
      flakes = Array.from({ length: n }, () => make()).sort((a, b) => a.z - b.z);
    },
    draw(ctx, t, m) {
      const dt = t > lastT ? Math.min(.05, t - lastT) : 0; lastT = t;
      const target = m.on ? (m.x / W - .5) * 2.4 : wind;
      windNow += (target - windNow) * .02;
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.vy * speed * dt;
        f.x += (windNow * (30 + f.z * 90) * dpr + Math.sin(t * f.sf + f.sway) * (8 + f.z * 22) * dpr) * speed * dt;
        if (f.y - f.r > H) Object.assign(f, make(-f.r * 2), { z: f.z, r: f.r, vy: f.vy });
        if (f.x < -f.r * 2) f.x += W + f.r * 4; else if (f.x > W + f.r * 2) f.x -= W + f.r * 4;
        ctx.globalAlpha = .35 + f.z * .55;
        const d = f.r * (f.z > .75 ? 3.2 : 2.2);                           // near flakes blur into bokeh
        ctx.drawImage(sprite, f.x - d, f.y - d, d * 2, d * 2);
      }
      ctx.globalAlpha = 1;
    },
  });
}
