/* SVG Draw — lines and outlines in an SVG draw themselves, either once when
   they scroll in, or tied to scroll position (they draw as you scroll and
   undraw as you scroll back). Great for signatures, diagrams, arrows, logos.

   svgDraw(svgEl, { mode: "view" | "scroll", duration: 1600, stagger: 120 })   */
import { inView, reduced, EASE } from "../core/util.js";

export function svgDraw(svg, { mode = "view", duration = 1600, stagger = 120, start = .85, end = .35 } = {}) {
  const shapes = [...svg.querySelectorAll("path, line, polyline, polygon, circle, ellipse, rect")];
  shapes.forEach(s => { s.setAttribute("pathLength", "1"); s.style.strokeDasharray = "1"; s.style.strokeDashoffset = reduced() ? "0" : "1"; });
  if (reduced()) return { play() {}, destroy() {} };
  if (mode === "scroll") {
    let raf = 0;
    const update = () => { raf = 0; const r = svg.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * start - r.top) / (innerHeight * (start - end) + r.height * .5)));
      shapes.forEach((s, i) => { const local = Math.max(0, Math.min(1, p * shapes.length - i * .6)); s.style.strokeDashoffset = 1 - local; }); };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener("scroll", on, { passive: true }); update();
    return { play() {}, destroy() { removeEventListener("scroll", on); } };
  }
  const play = () => shapes.forEach((s, i) => s.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration, delay: i * stagger, easing: EASE.wipe, fill: "forwards" }));
  inView(svg, play);
  return { play, destroy() {} };
}
