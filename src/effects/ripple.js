/* Ripple — clicking a button sends a ring of ink out from the exact point
   you pressed. Immediate feedback that the press registered.

   ripple(document.querySelectorAll(".btn"), { color: "rgba(255,255,255,.45)" })   */
import { reduced } from "../core/util.js";

export function ripple(targets, { color = "rgba(255,255,255,.45)", duration = 650 } = {}) {
  const els = targets instanceof Element ? [targets] : [...targets];
  const onDown = e => {
    if (reduced()) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));   // reach the farthest corner
    const ink = document.createElement("span"); ink.setAttribute("aria-hidden", "true");
    ink.style.cssText = `position:absolute;left:${x - R}px;top:${y - R}px;width:${R * 2}px;height:${R * 2}px;border-radius:50%;background:${color};pointer-events:none`;
    el.append(ink);
    ink.animate([{ transform: "scale(0)", opacity: 1 }, { transform: "scale(1)", opacity: 0 }], { duration, easing: "cubic-bezier(.16,1,.3,1)" }).onfinish = () => ink.remove();
  };
  els.forEach(el => { if (getComputedStyle(el).position === "static") el.style.position = "relative"; el.style.overflow = "hidden"; el.addEventListener("pointerdown", onDown); });
  return { destroy() { els.forEach(el => el.removeEventListener("pointerdown", onDown)); } };
}
