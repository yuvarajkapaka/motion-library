/* Fireworks — rockets climb, burst into peonies, rings and drooping willows,
   and the sparks fall and fade through their own smoke trails. Shells aim
   toward the cursor while it is over the sky; a click launches one right
   there. (canvas 2D)

   fireworks(el, { sky: ["#05060F", "#1A1030"], colors: ["#EE4B2B", "#FFD27A", "#7A5CFF", "#3CFFB0"], rate: 1 })   */
import { canvasLoop } from "../core/canvas-loop.js";
import { reduced } from "../core/util.js";

export function fireworks(el, { sky = ["#05060F", "#1A1030"], colors = ["#EE4B2B", "#FFD27A", "#7A5CFF", "#3CFFB0", "#FF71CE"], rate = 1, gravity = 1, trail = .22 } = {}) {
  const rockets = [], sparks = [], MAX = 2200;
  let W = 1, H = 1, dpr = 1, grad = null, lastT = 0, wait = .4, mouse = null, primed = false;
  const pick = () => colors[Math.random() * colors.length | 0];

  const launch = (tx, ty) => {
    const x = tx ?? W * (.15 + Math.random() * .7), y = ty ?? H * (.18 + Math.random() * .3);
    const sx = x + (Math.random() - .5) * W * .15, rise = Math.max(20 * dpr, H - y), g = 260 * dpr;
    const T = Math.sqrt(2 * rise / g);                     // time to the top of the arc, which is the burst point
    rockets.push({ x: sx, y: H, px: sx, py: H, vx: (x - sx) / T, vy: -Math.sqrt(2 * g * rise), ty: y, c: pick() });
  };
  const burst = r => {
    const kind = Math.random(), c = r.c, c2 = Math.random() < .35 ? pick() : c;
    const n = Math.min(MAX - sparks.length, kind < .2 ? 60 : 110);
    const power = (110 + Math.random() * 90) * dpr;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.2832;
      let v = kind < .2 ? power : power * Math.cbrt(Math.random());   // ring: all at one speed; peony: filled sphere
      const willow = kind > .8;
      sparks.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: willow ? 2.6 + Math.random() : 1.2 + Math.random() * .8, drag: willow ? 1.6 : 2.4, c: i % 3 ? c : c2, w: willow ? 1.3 : 1.8 });
    }
  };
  const step = dt => {
    wait -= dt * rate;
    if (wait <= 0) { wait = .45 + Math.random() * 1.1; launch(mouse ? mouse.x + (Math.random() - .5) * W * .12 : undefined, mouse ? Math.max(H * .12, mouse.y) : undefined); }
    const g = 90 * dpr * gravity;
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.px = r.x; r.py = r.y;
      r.vy += 260 * dpr * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      if (r.y <= r.ty || r.vy >= 0) { burst(r); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.px = s.x; s.py = s.y;
      const k = Math.exp(-s.drag * dt); s.vx *= k; s.vy = s.vy * k + g * .55 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.life += dt;
      if (s.life > s.max) sparks.splice(i, 1);
    }
  };

  const loop = canvasLoop(el, {
    resize(ctx, w, h, d) {
      W = w; H = h; dpr = d;
      grad = ctx.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, sky[0]); grad.addColorStop(1, sky[1]);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    },
    draw(ctx, t, m) {
      mouse = m.on ? m : null;
      let dt = t > lastT ? Math.min(.033, t - lastT) : 0; lastT = t;
      if (!primed && reduced()) { primed = true; for (let i = 0; i < 4; i++) launch(); for (let i = 0; i < 80; i++) step(1 / 60); dt = 0; }
      if (dt) step(dt);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = dt ? trail : 1; ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);   // the old frame fades: that is the smoke trail
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      for (const r of rockets) { ctx.strokeStyle = "#FFE9C2"; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.moveTo(r.px, r.py + 6 * dpr); ctx.lineTo(r.x, r.y); ctx.stroke(); }
      for (const s of sparks) {
        const f = 1 - s.life / s.max;
        ctx.globalAlpha = f * f * (s.life < .08 ? 1 : .9 + .1 * Math.sin(s.life * 40));
        ctx.strokeStyle = s.c; ctx.lineWidth = s.w * dpr * (.5 + f * .7);
        ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    },
  });
  // A click launches a shell to that spot. Tested against the box, so content on top still works.
  const onDown = e => {
    const b = el.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom || reduced()) return;
    launch((e.clientX - b.left) * dpr, (e.clientY - b.top) * dpr);
  };
  addEventListener("pointerdown", onDown, { passive: true });
  return { canvas: loop.canvas, destroy() { removeEventListener("pointerdown", onDown); loop.destroy(); } };
}
