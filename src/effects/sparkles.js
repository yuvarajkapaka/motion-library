/* Sparkles — little four-point stars twinkle in and out around an element,
   each one growing, turning and fading at a random spot. Hover and they come
   faster. For a launch badge, a "new" label or a magic button. They stop
   when the element is off-screen; with reduced motion a few sit still.

   sparkles(el, { colors: ["#FFD447", "#FFFFFF", "#FF8FB8"], rate: 4, size: [10, 22], hover: 3 })   */
import { reduced } from "../core/util.js";

const STAR = "M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z";

export function sparkles(el, { colors = ["#FFD447", "#FFFFFF", "#FF8FB8"], rate = 4, size = [10, 22], hover = 3 } = {}) {
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const made = new Set();
  const make = (x, y) => {
    const z = size[0] + Math.random() * (size[1] - size[0]), s = document.createElement("span");
    s.setAttribute("aria-hidden", "true");
    s.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:${z}px;height:${z}px;margin:${-z / 2}px;pointer-events:none;z-index:2`;
    s.innerHTML = `<svg viewBox="0 0 24 24" style="display:block;width:100%;height:100%;overflow:visible"><path d="${STAR}" fill="${colors[Math.floor(Math.random() * colors.length)]}"/></svg>`;
    el.append(s); made.add(s);
    return s;
  };
  if (reduced()) { [[8, 10], [92, 30], [60, 95]].forEach(([x, y]) => make(x, y)); return { destroy() { made.forEach(s => s.remove()); } }; }

  let timer = 0, visible = false, boost = 1;
  const spawn = () => {
    const s = make(-6 + Math.random() * 112, -18 + Math.random() * 136);
    s.animate([{ transform: "scale(0) rotate(0deg)", opacity: 0 }, { transform: "scale(1) rotate(45deg)", opacity: 1, offset: .5 }, { transform: "scale(0) rotate(90deg)", opacity: 0 }],
      { duration: 700 + Math.random() * 600, easing: "ease-in-out" }).finished.then(() => { s.remove(); made.delete(s); });
  };
  const loop = () => { if (visible && !document.hidden) spawn(); timer = setTimeout(loop, 1000 / (rate * boost) * (.4 + Math.random() * 1.2)); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; clearTimeout(timer); if (visible) loop(); });
  io.observe(el);
  const enter = () => { boost = hover; }, leave = () => { boost = 1; };
  el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
  return { destroy() { clearTimeout(timer); io.disconnect(); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); made.forEach(s => s.remove()); } };
}
