/* Cursor — a small dot that follows the pointer with a soft lag and grows
   into a labelled disc over anything with data-cursor="Label".
   Links and buttons make it swell slightly. Mouse/trackpad only.

   cursor({ color: "#EE4B2B", text: "#0E0E0E" })
   <a href="/work" data-cursor="View">…</a>                                  */
import { reduced, finePointer } from "../core/util.js";

export function cursor({ color = "#EE4B2B", text = "#0E0E0E", size = 10, big = 92, blend = "normal" } = {}) {
  if (reduced() || !finePointer()) return { destroy() {} };
  const dot = document.createElement("div");
  dot.setAttribute("aria-hidden", "true");
  dot.style.cssText = `position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;border-radius:50%;display:grid;place-items:center;
    background:${color};mix-blend-mode:${blend};width:${size}px;height:${size}px;translate:-50% -50%;
    transition:width .45s cubic-bezier(.16,1,.3,1),height .45s cubic-bezier(.16,1,.3,1);will-change:transform`;
  const label = document.createElement("span");
  label.style.cssText = `font:600 13px/1 system-ui,sans-serif;color:${text};opacity:0;transition:opacity .2s;white-space:nowrap`;
  dot.append(label); document.body.append(dot);

  let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
  // Runs only while the dot is catching up, then sleeps until the pointer moves again.
  const loop = () => {
    x += (tx - x) * .2; y += (ty - y) * .2;
    if (Math.abs(tx - x) < .1 && Math.abs(ty - y) < .1) { x = tx; y = ty; raf = 0; } else raf = requestAnimationFrame(loop);
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const onMove = e => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(loop); };
  const onOver = e => {
    const t = e.target.closest("[data-cursor], a, button"); if (!t) return;
    const isBig = t.hasAttribute("data-cursor"), s = isBig ? big : size * 3.2;
    dot.style.width = dot.style.height = s + "px";
    label.textContent = isBig ? t.dataset.cursor : ""; label.style.opacity = isBig ? 1 : 0;
  };
  const onOut = e => { if (e.target.closest("[data-cursor], a, button")) { dot.style.width = dot.style.height = size + "px"; label.style.opacity = 0; } };
  addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("pointerover", onOver); document.addEventListener("pointerout", onOut);
  return { destroy() { cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); document.removeEventListener("pointerover", onOver); document.removeEventListener("pointerout", onOut); dot.remove(); } };
}
