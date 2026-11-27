/* Point Sphere — a 3D cloud of points shaped as a sphere or torus, turning
   slowly while waves ripple through it. Near points are larger and
   brighter. Moving the cursor across it tilts it.

   pointSphere(el, { shape: "sphere" | "torus", color: "#F2F0EB", accent: "#EE4B2B", count: 1600 })   */
import { canvasLoop } from "../core/canvas-loop.js";

export function pointSphere(el, { shape = "sphere", color = "#F2F0EB", accent = "#EE4B2B", bg = "#0E0E0E", count = 1600, size = .36, speed = 1 } = {}) {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    if (shape === "torus") pts.push({ u: (i / count) * Math.PI * 2, v: i * golden * 7.3 });
    else { const y = 1 - (i / (count - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * golden; pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r }); }
  }
  let W = 1, H = 1, R = 1, dprv = 1, tiltX = -.35, tiltY = 0;
  return canvasLoop(el, {
    resize(ctx, w, h, dpr) { W = w; H = h; dprv = dpr; R = Math.min(w, h) * size; },
    draw(ctx, t, m) {
      t *= speed;
      const tx = m.on ? -.35 + (m.y / H - .5) * 1.2 : -.35, ty = m.on ? (m.x / W - .5) * 1.6 : 0;
      tiltX += (tx - tiltX) * .06; tiltY += (ty - tiltY) * .06;           // ease toward the cursor
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const rotY = t * .25 + tiltY, cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(tiltX), sx = Math.sin(tiltX);
      const F = 2.6;
      for (const p of pts) {
        let x, y, z;
        if (shape === "torus") {
          const rr = .34 + .08 * Math.sin(p.u * 3 + t * 1.4), ring = 1 - rr + rr * Math.cos(p.v);
          x = ring * Math.cos(p.u) * .78; z = ring * Math.sin(p.u) * .78; y = rr * Math.sin(p.v) * .78;
        } else {
          const wave = 1 + .07 * Math.sin(p.y * 6 + t * 1.6) * Math.cos(p.x * 4 - t) + .04 * Math.sin(p.z * 9 + t * 2.2);
          x = p.x * wave; y = p.y * wave; z = p.z * wave;
        }
        const X = x * cy - z * sy; let Z = x * sy + z * cy;             // turn
        const Y = y * cx - Z * sx; Z = y * sx + Z * cx;                 // tilt
        const s = F / (F + Z), depth = (1 - Z) / 2;                     // depth 1 = nearest
        const sz = (.6 + depth * 1.9) * dprv;
        ctx.globalAlpha = Math.max(.08, Math.min(1, .12 + depth * .88));
        ctx.fillStyle = depth > .86 && X > .1 ? accent : color;
        ctx.fillRect(W / 2 + X * R * s - sz / 2, H / 2 + Y * R * s - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    },
  });
}
