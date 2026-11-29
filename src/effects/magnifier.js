/* Magnifier — a round loupe follows the cursor over an image and shows it
   enlarged. It grows in on enter and shrinks away on leave; on touch it
   shows while your finger is down. Works with object-fit cover, contain
   and fill.

   magnifier(img, { zoom: 2.5, size: 170 })                                 */
import { reduced } from "../core/util.js";

export function magnifier(img, { zoom = 2.5, size = 170, ring = "rgba(255,255,255,.9)" } = {}) {
  const host = img.parentElement;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  const lens = document.createElement("div");
  lens.setAttribute("aria-hidden", "true");
  lens.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;border-radius:50%;pointer-events:none;z-index:5;
    background-repeat:no-repeat;box-shadow:0 0 0 2px ${ring},0 18px 50px rgba(0,0,0,.45);opacity:0;will-change:transform`;
  host.append(lens);
  const anim = reduced() ? 0 : 1;
  let x = 0, y = 0, tx = 0, ty = 0, s = 0, ts = 0, raf = 0, box = null;

  // Where the picture is actually drawn inside the img box (object-fit aware).
  const measure = () => {
    const r = img.getBoundingClientRect(), h = host.getBoundingClientRect();
    const nw = img.naturalWidth || r.width, nh = img.naturalHeight || r.height, fit = getComputedStyle(img).objectFit;
    const k = fit === "cover" ? Math.max(r.width / nw, r.height / nh) : fit === "contain" || fit === "scale-down" ? Math.min(r.width / nw, r.height / nh) : fit === "none" ? 1 : null;
    const dw = k ? nw * k : r.width, dh = k ? nh * k : r.height;
    box = { r, h, dw, dh, ox: (r.width - dw) / 2, oy: (r.height - dh) / 2 };
    lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
    lens.style.backgroundSize = `${dw * zoom}px ${dh * zoom}px`;
  };
  const paint = () => {
    const u = x - box.ox, v = y - box.oy;
    lens.style.backgroundPosition = `${size / 2 - u * zoom}px ${size / 2 - v * zoom}px`;
    lens.style.transform = `translate(${x + box.r.left - box.h.left - size / 2}px, ${y + box.r.top - box.h.top - size / 2}px) scale(${.4 + s * .6})`;
    lens.style.opacity = Math.min(1, s * 1.6);
  };
  const loop = () => {
    const k = anim ? .28 : 1;
    x += (tx - x) * k; y += (ty - y) * k; s += (ts - s) * (anim ? .18 : 1);
    paint();
    raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(ts - s) > .01 ? requestAnimationFrame(loop) : 0;
    if (!raf && ts === 0) { s = 0; paint(); }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const point = e => { const r = img.getBoundingClientRect(); tx = Math.max(0, Math.min(r.width, e.clientX - r.left)); ty = Math.max(0, Math.min(r.height, e.clientY - r.top)); };
  const enter = e => { measure(); point(e); if (ts === 0 && s < .05) { x = tx; y = ty; } ts = 1; kick(); };
  const move = e => { if (!ts) return enter(e); point(e); kick(); };
  const leave = () => { ts = 0; kick(); };
  img.addEventListener("pointerenter", enter); img.addEventListener("pointermove", move);
  img.addEventListener("pointerleave", leave); img.addEventListener("pointercancel", leave);
  const up = e => { if (e.pointerType !== "mouse") leave(); };
  const down = e => { if (e.pointerType !== "mouse") enter(e); };
  img.addEventListener("pointerup", up); img.addEventListener("pointerdown", down);
  img.style.cursor = "none";
  return { set zoom(z) { zoom = z; if (box) measure(); }, destroy() { cancelAnimationFrame(raf); lens.remove(); img.style.cursor = "";
    img.removeEventListener("pointerenter", enter); img.removeEventListener("pointermove", move); img.removeEventListener("pointerleave", leave); img.removeEventListener("pointercancel", leave); img.removeEventListener("pointerup", up); img.removeEventListener("pointerdown", down); } };
}
