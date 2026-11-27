/* Image Trail — moving the cursor across an area drops a trail of images
   that pop in, then drift down and fade. Great for a "work" or "gallery" hero.

   imageTrail(area, { images: ["a.webp", "b.webp", "c.webp"], size: 220, spacing: 90 })   */
import { reduced, finePointer, EASE } from "../core/util.js";

export function imageTrail(el, { images = [], size = 220, spacing = 90, life = 900 } = {}) {
  if (reduced() || !finePointer() || !images.length) return { destroy() {} };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.overflow = "hidden";
  images.forEach(src => { const i = new Image(); i.src = src; });   // preload
  let lx = null, ly = null, idx = 0, z = 1;
  const onMove = e => {
    const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (lx !== null && Math.hypot(x - lx, y - ly) < spacing) return;
    const ang = lx === null ? 0 : Math.atan2(y - ly, x - lx);
    lx = x; ly = y;
    const img = document.createElement("img");
    img.src = images[idx++ % images.length]; img.alt = ""; img.setAttribute("aria-hidden", "true");
    img.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:auto;translate:-50% -50%;pointer-events:none;z-index:${z++};border-radius:4px;box-shadow:0 18px 40px rgba(0,0,0,.35)`;
    el.append(img);
    const tilt = Math.cos(ang) * 6;
    img.animate([{ transform: `scale(.6) rotate(${tilt}deg)`, opacity: 0 }, { transform: `scale(1) rotate(${tilt}deg)`, opacity: 1, offset: .18 },
      { transform: `scale(.94) translateY(40px) rotate(${tilt}deg)`, opacity: 0 }], { duration: life, easing: EASE.arrive, fill: "forwards" })
      .onfinish = () => img.remove();
  };
  el.addEventListener("pointermove", onMove);
  return { destroy() { el.removeEventListener("pointermove", onMove); } };
}
