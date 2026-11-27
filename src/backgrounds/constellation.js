/* Constellation — slow-drifting points joined by fine lines when they come
   close. The cursor is a star too: nearby points reach out to it.

   constellation(el, { dot: "#FFFFFF", line: "#EE4B2B", bg: "#0E0E0E", count: 90 })   */
export function constellation(el, { dot = "#F2F0EB", line = "#EE4B2B", bg = "#0E0E0E", count = 130, link = 140, speed = 1 } = {}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", pointerEvents: "none" });
  el.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, pts = [];
  const mouse = { x: 0, y: 0, on: false };
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; };
  const lineRGB = rgb(line);

  const resize = () => {
    W = canvas.width = Math.max(1, Math.round(el.clientWidth * dpr)); H = canvas.height = Math.max(1, Math.round(el.clientHeight * dpr));
    const n = Math.round(count * Math.max(.55, Math.min(1.6, (el.clientWidth * el.clientHeight) / (1200 * 700))));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25 * dpr, vy: (Math.random() - .5) * .25 * dpr, r: (Math.random() * 1.2 + .6) * dpr }));
    draw();
  };
  const draw = () => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const L = link * dpr, L2 = L * L;
    ctx.lineWidth = dpr * .8;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < L2) { ctx.strokeStyle = `rgba(${lineRGB},${(1 - d2 / L2) * .75})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      if (mouse.on) {
        const dx = a.x - mouse.x, dy = a.y - mouse.y, d2 = dx * dx + dy * dy, M = L * 1.5;
        if (d2 < M * M) { ctx.strokeStyle = `rgba(${lineRGB},${(1 - Math.sqrt(d2) / M) * .9})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
    }
    ctx.fillStyle = dot;
    for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); }
  };
  const step = () => {
    for (const p of pts) {
      p.x += p.vx * speed; p.y += p.vy * speed;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      if (mouse.on) { const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy); if (d < 200 * dpr && d > 1) { p.x += dx / d * .25 * dpr; p.y += dy / d * .25 * dpr; } }   // gentle pull
    }
    draw();
  };

  let running = false, raf = 0, visible = true;
  const frame = () => { raf = requestAnimationFrame(frame); step(); };
  const start = () => { if (running || reduced || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onMove = e => { const b = el.getBoundingClientRect(); mouse.x = (e.clientX - b.left) * dpr; mouse.y = (e.clientY - b.top) * dpr; mouse.on = true; };
  const onLeave = () => { mouse.on = false; };
  if (!reduced) { el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave); }
  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);
  resize(); start();
  return { canvas, destroy() { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis);
    el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); canvas.remove(); } };
}
