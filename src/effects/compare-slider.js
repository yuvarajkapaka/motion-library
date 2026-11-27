/* Compare Slider — before and after, split by a handle you drag (or click,
   or move with the arrow keys). The handle glides to where you point.

   Markup: <div class="compare"><img src="before.webp" alt="Before"><img data-after src="after.webp" alt="After"></div>
   compareSlider(el, { start: 50 })                                          */
import { reduced } from "../core/util.js";

export function compareSlider(el, { start = 50, after = "[data-after]", label = "Comparison position" } = {}) {
  const top = el.querySelector(after);
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(el.style, { touchAction: "pan-y", userSelect: "none", cursor: "ew-resize", overflow: "hidden" });
  Object.assign(top.style, { position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" });
  el.querySelectorAll("img").forEach(i => i.draggable = false);
  const handle = document.createElement("div");
  handle.setAttribute("role", "slider"); handle.setAttribute("aria-label", label); handle.setAttribute("aria-valuemin", "0"); handle.setAttribute("aria-valuemax", "100"); handle.tabIndex = 0;
  Object.assign(handle.style, { position: "absolute", top: "0", bottom: "0", left: "0", width: "2px", marginLeft: "-1px", background: "#fff", zIndex: "3", boxShadow: "0 0 12px rgba(0,0,0,.35)" });
  handle.innerHTML = `<span style="position:absolute;left:50%;top:50%;width:46px;height:46px;translate:-50% -50%;border-radius:50%;background:#fff;box-shadow:0 6px 20px rgba(0,0,0,.35);display:grid;place-items:center">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0E0E0E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6-6 6 6 6M15 6l6 6-6 6"/></svg></span>`;
  el.append(handle);
  let pos = start, target = start, raf = 0, dragging = false, glide = .2;
  const set = p => { top.style.clipPath = `inset(0 0 0 ${p.toFixed(2)}%)`; handle.style.left = p.toFixed(2) + "%"; handle.setAttribute("aria-valuenow", Math.round(p)); };
  const tick = () => { pos += (target - pos) * (reduced() ? 1 : glide); set(pos); raf = Math.abs(target - pos) > .05 ? requestAnimationFrame(tick) : 0; };
  const to = p => { target = Math.max(0, Math.min(100, p)); if (!raf) raf = requestAnimationFrame(tick); };
  const fromEvent = e => { const b = el.getBoundingClientRect(); return (e.clientX - b.left) / b.width * 100; };
  // A click glides the handle over; once dragging, it tracks the pointer closely.
  const onDown = e => { dragging = true; glide = .2; to(fromEvent(e)); try { el.setPointerCapture(e.pointerId); } catch {} };
  const onMove = e => { if (dragging) { glide = .5; to(fromEvent(e)); } };
  const onUp = () => { dragging = false; };
  const onKey = e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); to(target + (e.key === "ArrowRight" ? 5 : -5)); } };
  el.addEventListener("pointerdown", onDown); el.addEventListener("pointermove", onMove); el.addEventListener("pointerup", onUp); el.addEventListener("pointercancel", onUp);
  handle.addEventListener("keydown", onKey);
  set(pos);
  return { set: to, destroy() { cancelAnimationFrame(raf); handle.remove(); ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((t, i) => el.removeEventListener(t, [onDown, onMove, onUp, onUp][i])); } };
}
