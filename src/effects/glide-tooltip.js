/* Glide Tooltip — one tooltip shared by a row of things. The first time it
   waits a moment before appearing; after that, moving to a neighbour makes
   it glide straight across and reshape to the new label instead of
   blinking out and in. Works on hover and keyboard focus; Escape hides it.

   glideTooltip(document.querySelectorAll("[data-tip]"), { container: toolbar, delay: 450 })
   The text comes from each target's data-tip attribute.                    */
import { reduced, EASE } from "../core/util.js";

let uid = 0;
export function glideTooltip(targets, { container = document.body, delay = 450, grace = 300, gap = 10 } = {}) {
  const els = [...targets];
  if (getComputedStyle(container).position === "static") container.style.position = "relative";
  const tip = document.createElement("div"), label = document.createElement("span");
  tip.id = `glide-tip-${++uid}`; tip.className = "glide-tip"; tip.setAttribute("role", "tooltip");
  const t = reduced() ? "none" : `transform .38s ${EASE.arrive}, width .38s ${EASE.arrive}, opacity .18s linear`;
  tip.style.cssText = `position:absolute;left:0;top:0;z-index:30;pointer-events:none;white-space:nowrap;opacity:0;transition:${t}`;
  tip.append(label); container.append(tip);
  let showT = 0, hideT = 0, shownAt = 0, current = null, visible = false;

  const place = el => {
    const c = container.getBoundingClientRect(), b = el.getBoundingClientRect();
    label.textContent = el.dataset.tip;
    tip.style.width = "";                                                   // measure the natural width of the new text
    const w = tip.offsetWidth, h = tip.offsetHeight;
    const x = b.left - c.left + container.scrollLeft + b.width / 2 - w / 2, y = b.top - c.top + container.scrollTop - h - gap;
    return { x: Math.max(0, Math.min(container.clientWidth - w, x)), y, w };
  };
  const show = el => {
    clearTimeout(hideT); clearTimeout(showT);
    const go = () => {
      const glide = visible, prevW = tip.offsetWidth;
      const { x, y, w } = place(el);
      if (glide) { tip.style.width = prevW + "px"; tip.offsetWidth; tip.style.width = w + "px"; }    // animate width from the old label's
      else { tip.style.transition = "none"; tip.style.transform = `translate(${x}px, ${y + 6}px) scale(.96)`; tip.offsetWidth; tip.style.transition = t; }
      tip.style.transform = `translate(${x}px, ${y}px)`; tip.style.opacity = "1";
      current?.removeAttribute("aria-describedby"); current = el; el.setAttribute("aria-describedby", tip.id);
      visible = true; shownAt = performance.now();
    };
    visible || performance.now() - shownAt < grace ? go() : (showT = setTimeout(go, delay));
  };
  const hide = () => {
    clearTimeout(showT);
    hideT = setTimeout(() => { tip.style.opacity = "0"; visible = false; shownAt = performance.now(); current?.removeAttribute("aria-describedby"); current = null; }, 80);
  };
  const onKey = e => { if (e.key === "Escape" && visible) { clearTimeout(hideT); tip.style.opacity = "0"; visible = false; } };
  const handlers = els.map(el => { const s = () => show(el); el.addEventListener("pointerenter", s); el.addEventListener("focus", s); el.addEventListener("pointerleave", hide); el.addEventListener("blur", hide); return [el, s]; });
  addEventListener("keydown", onKey);
  return { destroy() { tip.remove(); removeEventListener("keydown", onKey); handlers.forEach(([el, s]) => { el.removeEventListener("pointerenter", s); el.removeEventListener("focus", s); el.removeEventListener("pointerleave", hide); el.removeEventListener("blur", hide); }); } };
}
