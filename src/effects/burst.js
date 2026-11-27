/* Burst — a click sets off a little explosion of confetti from the exact
   spot: pieces fly out, tumble, catch the light and fall away. For "Sent!",
   "Copied!", likes and other small wins.

   burst(buttons, { colors: ["#EE4B2B", "#FFD27A", "#7A5CFF", "#FFFFFF"], count: 34 })
   const b = burst(); b.fire(x, y)      // fire it yourself                    */
import { reduced } from "../core/util.js";

let canvas, ctx, parts = [], raf = 0;
function layer() {
  if (canvas) return;
  canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "9998" });
  document.body.append(canvas);
  ctx = canvas.getContext("2d");
}
function frame() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== innerWidth * dpr) { canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.vx *= .985; p.vy = p.vy * .985 + .32; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 1; p.flip += p.vf;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.cos(p.flip));        // tumbling = squashing on one axis
    ctx.globalAlpha = Math.min(1, p.life / 25); ctx.fillStyle = p.c;
    if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.s * .55, 0, 6.283); ctx.fill(); } else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    ctx.restore();
  }
  raf = parts.length ? requestAnimationFrame(frame) : 0;
  if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
}

export function burst(targets, { colors = ["#EE4B2B", "#FFD27A", "#7A5CFF", "#FFFFFF", "#35D6F0"], count = 34, power = 1, spread = 360 } = {}) {
  const fire = (x, y) => {
    if (reduced()) return;
    layer();
    for (let i = 0; i < count; i++) {
      const a = (-90 + (Math.random() - .5) * spread) * Math.PI / 180, v = (4 + Math.random() * 9) * power;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: Math.random() * 6, vr: (Math.random() - .5) * .4, flip: Math.random() * 6, vf: .1 + Math.random() * .2,
        s: 6 + Math.random() * 7, c: colors[i % colors.length], round: Math.random() < .3, life: 70 + Math.random() * 50 });
    }
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const list = typeof targets === "string" ? [...document.querySelectorAll(targets)] : targets ? (targets.length !== undefined ? [...targets] : [targets]) : [];
  const onClick = e => { const b = e.currentTarget.getBoundingClientRect(); fire(e.clientX || b.left + b.width / 2, e.clientY || b.top + b.height / 2); };
  list.forEach(t => t.addEventListener("click", onClick));
  return { fire, destroy() { list.forEach(t => t.removeEventListener("click", onClick)); } };
}
