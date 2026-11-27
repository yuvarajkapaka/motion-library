/* Fireflies — soft points of light drifting at different depths: near ones
   large and out of focus (bokeh), far ones small and sharp. They wander away
   from the cursor like disturbed insects.

   fireflies(el, { colors: ["#FFD27A", "#EE4B2B"], bg: "#07080C", count: 70 })   */
export function fireflies(el, { colors = ["#FFD27A", "#EE4B2B", "#FFF3D6"], bg = "#07080C", count = 70, speed = 1 } = {}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", pointerEvents: "none" });
  el.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, flies = [], sprites = [];
  const mouse = { x: -1e4, y: -1e4 };

  // Pre-render one glow sprite per colour (fast to draw many times).
  const makeSprite = c => { const s = document.createElement("canvas"); s.width = s.height = 128; const g = s.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64); grd.addColorStop(0, c); grd.addColorStop(.25, c + "CC"); grd.addColorStop(1, c + "00");
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128); return s; };
  sprites = colors.map(makeSprite);

  const resize = () => {
    W = canvas.width = Math.max(1, Math.round(el.clientWidth * dpr)); H = canvas.height = Math.max(1, Math.round(el.clientHeight * dpr));
    flies = Array.from({ length: count }, (_, i) => { const z = Math.random();
      return { x: Math.random() * W, y: Math.random() * H, z, a: Math.random() * 6.28, s: sprites[i % sprites.length], ph: Math.random() * 6.28, vx: 0, vy: 0 }; });
    draw(0);
  };
  const draw = time => {
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (const f of flies) {
      const size = (6 + f.z * f.z * 70) * dpr;                        // near = big bokeh
      const blink = .55 + .45 * Math.sin(time * .0016 * (1 + f.z) + f.ph);
      ctx.globalAlpha = (.25 + .75 * (1 - f.z * .6)) * blink * (f.z > .7 ? .45 : 1);
      ctx.drawImage(f.s, f.x - size / 2, f.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  };
  const step = time => {
    for (const f of flies) {
      f.a += (Math.random() - .5) * .25;                              // wandering heading
      const sp = (.15 + f.z * .5) * dpr * speed;
      f.vx += Math.cos(f.a) * sp * .05; f.vy += Math.sin(f.a) * sp * .05 - .004 * dpr;
      const dx = f.x - mouse.x, dy = f.y - mouse.y, d = Math.hypot(dx, dy), R = 160 * dpr;
      if (d < R && d > 1) { f.vx += dx / d * (1 - d / R) * .6 * dpr; f.vy += dy / d * (1 - d / R) * .6 * dpr; }   // scatter from cursor
      f.vx *= .95; f.vy *= .95; f.x += f.vx; f.y += f.vy;
      if (f.x < -80) f.x = W + 80; if (f.x > W + 80) f.x = -80; if (f.y < -80) f.y = H + 80; if (f.y > H + 80) f.y = -80;
    }
    draw(time);
  };
  let running = false, raf = 0, visible = true;
  const frame = t => { raf = requestAnimationFrame(frame); step(t); };
  const start = () => { if (running || reduced || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onMove = e => { const b = el.getBoundingClientRect(); mouse.x = (e.clientX - b.left) * dpr; mouse.y = (e.clientY - b.top) * dpr; };
  const onLeave = () => { mouse.x = mouse.y = -1e4; };
  if (!reduced) { el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave); }
  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);
  resize(); start();
  return { canvas, destroy() { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis);
    el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); canvas.remove(); } };
}
