/* Eyes — a pair (or a crowd) of eyes that watch the cursor wherever it
   goes on the page, with pupils that lag a touch behind, and blink now and
   then. When the pointer leaves they glance around on their own. Good for
   404 pages, empty states and playful mascots.

   eyes(container, { eyes: "[data-eye]", pupil: .42, blink: true })
   Each [data-eye] is a round element; a pupil is added inside it.          */
import { reduced } from "../core/util.js";

export function eyes(root, { eyes: sel = "[data-eye]", pupil = .42, color = "#0E0E0E", blink = true } = {}) {
  const still = reduced();
  const list = [...root.querySelectorAll(sel)].map(eye => {
    eye.setAttribute("aria-hidden", "true");
    if (getComputedStyle(eye).position === "static") eye.style.position = "relative";
    const p = document.createElement("i");
    p.style.cssText = `position:absolute;left:50%;top:50%;width:${pupil * 100}%;aspect-ratio:1;border-radius:50%;background:${color};translate:-50% -50%;will-change:transform`;
    p.innerHTML = `<b style="position:absolute;left:22%;top:18%;width:28%;aspect-ratio:1;border-radius:50%;background:#fff;opacity:.85"></b>`;
    eye.append(p);
    return { eye, p, x: 0, y: 0, tx: 0, ty: 0 };
  });
  let raf = 0, mx = null, my = null, idle = 0;

  const aim = () => {
    list.forEach(e => {
      const b = e.eye.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const reach = b.width * (1 - pupil) / 2 * .9;
      if (mx === null) { e.tx = Math.cos(idle) * reach * .6; e.ty = Math.sin(idle * 1.3) * reach * .35; return; }
      const dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (b.width * 3));
      e.tx = dx / d * reach * k; e.ty = dy / d * reach * k;
    });
  };
  const frame = () => {
    let busy = false;
    list.forEach(e => {
      e.x += (e.tx - e.x) * .22; e.y += (e.ty - e.y) * .22;
      e.p.style.transform = `translate(${e.x.toFixed(2)}px, ${e.y.toFixed(2)}px)`;
      if (Math.abs(e.tx - e.x) + Math.abs(e.ty - e.y) > .1) busy = true;
    });
    raf = busy ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf && !still) raf = requestAnimationFrame(frame); };
  const onMove = e => { mx = e.clientX; my = e.clientY; aim(); kick(); };
  const onLeave = e => { if (!e.relatedTarget) { mx = my = null; } };
  addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("pointerout", onLeave);
  const glance = setInterval(() => { if (mx === null && !still) { idle = Math.random() * 6.28; aim(); kick(); } }, 1600);
  let blinkT = 0;
  const doBlink = () => {
    if (!still && !document.hidden) list.forEach(e => e.eye.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(.08)" }, { transform: "scaleY(1)" }], { duration: 170, easing: "ease-in-out" }));
    blinkT = setTimeout(doBlink, 2200 + Math.random() * 4200);
  };
  if (blink) blinkT = setTimeout(doBlink, 1500);
  return { destroy() { cancelAnimationFrame(raf); clearInterval(glance); clearTimeout(blinkT); removeEventListener("pointermove", onMove); document.removeEventListener("pointerout", onLeave); list.forEach(e => e.p.remove()); } };
}
