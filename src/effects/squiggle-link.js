/* Squiggle Link — a link's underline turns into a travelling wave while
   you hover or focus it, then irons itself flat again when you leave.

   squiggleLink(links, { color: "#EE4B2B", amplitude: 3, wavelength: 14, thickness: 1.6 })   */
import { reduced } from "../core/util.js";

export function squiggleLink(targets, { color = "currentColor", amplitude = 3, wavelength = 14, thickness = 1.6, speed = 1, offset = .2 } = {}) {
  const list = targets instanceof Element ? [targets] : [...targets];
  const NS = "http://www.w3.org/2000/svg", H = amplitude * 2 + thickness * 2 + 2;
  const still = reduced();
  const made = list.map(a => {
    if (getComputedStyle(a).display === "inline") a.style.display = "inline-block";
    if (getComputedStyle(a).position === "static") a.style.position = "relative";
    a.style.textDecoration = "none";
    const svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
    svg.setAttribute("aria-hidden", "true"); svg.setAttribute("height", H);
    svg.style.cssText = `position:absolute;left:0;width:100%;bottom:calc(${-offset}em - ${H / 2}px);overflow:visible;pointer-events:none`;
    Object.entries({ fill: "none", stroke: color, "stroke-width": thickness, "stroke-linecap": "round" }).forEach(([k, v]) => path.setAttribute(k, v));
    svg.append(path); a.append(svg);
    const s = { a, path, amp: 0, target: 0, phase: 0, raf: 0, prev: 0 };
    const draw = () => {
      const w = a.clientWidth, mid = H / 2;
      let d = `M0 ${mid.toFixed(2)}`;
      for (let x = 2; x <= w; x += 2) {
        const edge = Math.min(1, x / 10, (w - x) / 10);                  // ends stay pinned so the line keeps its length
        d += `L${x} ${(mid + Math.sin(x / wavelength * 6.2832 - s.phase) * s.amp * edge).toFixed(2)}`;
      }
      path.setAttribute("d", d);
    };
    const frame = now => {
      const dt = Math.min(.05, s.prev ? (now - s.prev) / 1000 : 0); s.prev = now;
      s.amp += (s.target - s.amp) * Math.min(1, dt * 9); s.phase += dt * 9 * speed;
      draw();
      if (s.target || s.amp > .02) s.raf = requestAnimationFrame(frame); else { s.amp = 0; draw(); s.raf = 0; s.prev = 0; }
    };
    s.on = () => { if (still) return; s.target = amplitude; if (!s.raf) s.raf = requestAnimationFrame(frame); };
    s.off = () => { s.target = 0; };
    ["pointerenter", "focus"].forEach(n => a.addEventListener(n, s.on)); ["pointerleave", "blur"].forEach(n => a.addEventListener(n, s.off));
    s.ro = new ResizeObserver(draw); s.ro.observe(a);
    s.svg = svg; draw();
    return s;
  });
  return { destroy() { made.forEach(s => { cancelAnimationFrame(s.raf); s.ro.disconnect(); s.svg.remove();
    ["pointerenter", "focus"].forEach(n => s.a.removeEventListener(n, s.on)); ["pointerleave", "blur"].forEach(n => s.a.removeEventListener(n, s.off)); }); } };
}
