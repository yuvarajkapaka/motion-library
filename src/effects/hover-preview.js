/* Hover Preview — a list of project names; hovering one shows its image in
   a frame that floats after the cursor, leaning with the speed. Moving to
   another name swaps the picture with a quick slide. The classic portfolio
   "work list".

   Markup: <ul><li data-preview="work.webp">Project name</li>…</ul>
   hoverPreview(list, { width: 340 })                                       */
import { reduced, finePointer, EASE } from "../core/util.js";

export function hoverPreview(list, { items = "[data-preview]", width = 340, ratio = 4 / 3, ease = .14 } = {}) {
  if (!finePointer()) return { destroy() {} };
  const rows = [...list.querySelectorAll(items)];
  rows.forEach(r => { const i = new Image(); i.src = r.dataset.preview; });          // preload
  const frame = document.createElement("div");
  frame.setAttribute("aria-hidden", "true");
  Object.assign(frame.style, { position: "fixed", left: "0", top: "0", width: width + "px", height: width / ratio + "px", zIndex: "50", pointerEvents: "none", borderRadius: "10px", overflow: "hidden",
    transform: "translate(-50%, -50%) scale(0)", willChange: "transform", boxShadow: "0 30px 80px rgba(0,0,0,.45)" });
  document.body.append(frame);
  let x = 0, y = 0, tx = 0, ty = 0, s = 0, st = 0, raf = 0, current = null;
  const show = src => {
    if (current === src) return; current = src;
    const img = document.createElement("img");
    img.src = src; img.alt = "";
    Object.assign(img.style, { position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" });
    frame.append(img);
    if (!reduced() && frame.children.length > 1) img.animate([{ clipPath: "inset(100% 0 0 0)", transform: "scale(1.15)" }, { clipPath: "inset(0 0 0 0)", transform: "scale(1)" }], { duration: 520, easing: EASE.arrive });
    while (frame.children.length > 2) frame.firstChild.remove();
  };
  const tick = () => {
    const k = reduced() ? 1 : ease, px = x;
    x += (tx - x) * k; y += (ty - y) * k; s += (st - s) * (reduced() ? 1 : .16);
    const lean = Math.max(-12, Math.min(12, (x - px) * .5));
    frame.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${lean.toFixed(2)}deg) scale(${s.toFixed(3)})`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(st - s) > .01 ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const onMove = e => { tx = e.clientX; ty = e.clientY; if (st === 0) { x = tx; y = ty; } kick(); };
  const onOver = e => { const r = e.target.closest(items); if (!r || !list.contains(r)) return; rows.forEach(o => o.classList.toggle("is-active", o === r)); list.classList.add("is-hovering"); show(r.dataset.preview); st = 1; kick(); };
  const onLeave = () => { st = 0; current = null; list.classList.remove("is-hovering"); rows.forEach(o => o.classList.remove("is-active")); kick(); };
  list.addEventListener("pointermove", onMove); list.addEventListener("pointerover", onOver); list.addEventListener("pointerleave", onLeave);
  return { destroy() { cancelAnimationFrame(raf); frame.remove(); list.removeEventListener("pointermove", onMove); list.removeEventListener("pointerover", onOver); list.removeEventListener("pointerleave", onLeave); } };
}
