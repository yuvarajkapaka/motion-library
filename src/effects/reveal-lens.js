/* Reveal Lens — a circle follows the cursor and shows a hidden layer
   underneath: different words, a colour photo over a grey one, a sketch
   under a render. It opens when you enter and closes when you leave.

   Markup: <div class="lens-area"> base content <div data-lens> hidden layer </div></div>
   revealLens(area, { size: 170 })                                           */
import { reduced, finePointer } from "../core/util.js";

export function revealLens(el, { layer = "[data-lens]", size = 170, ease = .16 } = {}) {
  const top = el.querySelector(layer);
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(top.style, { position: "absolute", inset: "0", pointerEvents: "none", clipPath: "circle(0px at 50% 50%)" });
  top.setAttribute("aria-hidden", "true");
  if (!finePointer()) { top.style.clipPath = "none"; top.style.display = "none"; return { destroy() {} }; }
  let x = 0, y = 0, tx = 0, ty = 0, r = 0, rt = 0, raf = 0;
  const tick = () => {
    const k = reduced() ? 1 : ease;
    x += (tx - x) * k; y += (ty - y) * k; r += (rt - r) * (reduced() ? 1 : .14);
    top.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(rt - r) > .3 ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const onEnter = e => { const b = el.getBoundingClientRect(); x = tx = e.clientX - b.left; y = ty = e.clientY - b.top; rt = size; kick(); };
  const onMove = e => { const b = el.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; rt = size; kick(); };
  const onLeave = () => { rt = 0; kick(); };
  el.addEventListener("pointerenter", onEnter); el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave);
  return { destroy() { cancelAnimationFrame(raf); el.removeEventListener("pointerenter", onEnter); el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); } };
}
