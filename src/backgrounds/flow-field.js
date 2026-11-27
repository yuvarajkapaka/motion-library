/* Flow Field — thousands of particles drift along an invisible current,
   leaving fading ink trails that build into silky threads. The cursor
   stirs the current around it.

   flowField(el, { colors: ["#EE4B2B", "#FFFFFF"], bg: "#0E0E0E", count: 1800 })   */

// Small, fast 3D value-noise for the field angle (no dependencies).
const P = new Uint8Array(512);
(() => { const p = [...Array(256).keys()]; let s = 7;
  for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255]; })();
const fade = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
const grad = (h, x, y, z) => { const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
function noise3(x, y, z) {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
  x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
  const u = fade(x), v = fade(y), w = fade(z);
  const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
  return lerp(lerp(lerp(grad(P[AA] & 15, x, y, z), grad(P[BA] & 15, x - 1, y, z), u), lerp(grad(P[AB] & 15, x, y - 1, z), grad(P[BB] & 15, x - 1, y - 1, z), u), v),
    lerp(lerp(grad(P[AA + 1] & 15, x, y, z - 1), grad(P[BA + 1] & 15, x - 1, y, z - 1), u), lerp(grad(P[AB + 1] & 15, x, y - 1, z - 1), grad(P[BB + 1] & 15, x - 1, y - 1, z - 1), u), v), w);
}

export function flowField(el, { colors = ["#EE4B2B", "#F2F0EB"], bg = "#0E0E0E", count = 2200, speed = 1, scale = .0022, trail = .035, width = 1.2 } = {}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", pointerEvents: "none" });
  el.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  let W = 0, H = 0, parts = [];
  const mouse = { x: -1e4, y: -1e4, on: 0 };

  const seed = () => {
    const n = Math.round(count * Math.min(1.4, (W * H) / (1440 * 900 * dpr * dpr)));
    parts = Array.from({ length: n }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, life: Math.random() * 300, c: colors[i % 7 === 0 ? 1 : 0] }));
  };
  const clear = () => { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); };
  const resize = () => { W = canvas.width = Math.max(1, Math.round(el.clientWidth * dpr)); H = canvas.height = Math.max(1, Math.round(el.clientHeight * dpr)); clear(); seed(); };

  let t = 0;
  const step = steps => {
    for (let k = 0; k < steps; k++) {
      // fade previous strokes toward the background -> trails
      ctx.globalAlpha = trail; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      ctx.lineWidth = width * dpr;
      t += .0016 * speed;
      for (const p of parts) {
        let a = noise3(p.x * scale / dpr, p.y * scale / dpr, t) * Math.PI * 4;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy, r = 160 * dpr;
        if (mouse.on && d2 < r * r) a += (1 - Math.sqrt(d2) / r) * 2.2;         // stir around the cursor
        const nx = p.x + Math.cos(a) * 1.6 * dpr * speed, ny = p.y + Math.sin(a) * 1.6 * dpr * speed;
        ctx.strokeStyle = p.c; ctx.globalAlpha = .9;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
        p.x = nx; p.y = ny;
        if (--p.life < 0 || p.x < 0 || p.x > W || p.y < 0 || p.y > H) { p.x = Math.random() * W; p.y = Math.random() * H; p.life = 200 + Math.random() * 200; }
      }
      ctx.globalAlpha = 1;
    }
  };

  let running = false, raf = 0, visible = true;
  const frame = () => { raf = requestAnimationFrame(frame); step(1); };
  const start = () => { if (running || reduced || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onMove = e => { const b = el.getBoundingClientRect(); mouse.x = (e.clientX - b.left) * dpr; mouse.y = (e.clientY - b.top) * dpr; mouse.on = 1; };
  const onLeave = () => { mouse.on = 0; };
  if (!reduced) { el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave); }
  const ro = new ResizeObserver(() => { resize(); if (reduced) step(120); }); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);
  resize(); if (reduced) step(120); else start();

  return { canvas, destroy() { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis);
    el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); canvas.remove(); } };
}
