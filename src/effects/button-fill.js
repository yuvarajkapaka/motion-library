/* Button Fill — on hover, colour floods into the button from the side the
   cursor came in, and drains out toward the side it leaves.

   buttonFill(document.querySelectorAll(".btn"), { fill: "#EE4B2B", text: "#0E0E0E" })   */
import { reduced } from "../core/util.js";

export function buttonFill(targets, { fill = "#EE4B2B", text = "#0E0E0E", duration = 520 } = {}) {
  const els = targets instanceof Element ? [targets] : [...targets];
  const edge = (el, e) => {                                           // which edge is the cursor nearest?
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    return Math.abs(x) * r.width > Math.abs(y) * r.height ? (x < 0 ? "left" : "right") : (y < 0 ? "top" : "bottom");
  };
  const from = { left: "inset(0 100% 0 0)", right: "inset(0 0 0 100%)", top: "inset(0 0 100% 0)", bottom: "inset(100% 0 0 0)" };
  const cleanups = els.map(el => {
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    el.style.overflow = "hidden"; el.style.isolation = "isolate";
    const layer = document.createElement("span"); layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = `position:absolute;inset:0;background:${fill};z-index:-1;clip-path:inset(0 100% 0 0)`;
    el.prepend(layer);
    const base = getComputedStyle(el).color;
    const enter = e => {
      el.style.transition = `color ${duration * .6}ms`; el.style.color = text;
      if (reduced()) { layer.style.clipPath = "inset(0)"; return; }
      layer.animate([{ clipPath: from[edge(el, e)] }, { clipPath: "inset(0 0 0 0)" }], { duration, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" });
    };
    const leave = e => {
      el.style.color = base;
      if (reduced()) { layer.style.clipPath = from.left; return; }
      layer.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: from[edge(el, e)] }], { duration: duration * .8, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    };
    el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); layer.remove(); };
  });
  return { destroy() { cleanups.forEach(f => f()); } };
}
