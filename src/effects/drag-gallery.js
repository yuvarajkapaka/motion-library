/* Drag Gallery — a row you can grab and fling. It keeps gliding after you
   let go, slows naturally, and stretches a little at the ends. Items lean
   with the speed. Works with mouse, touch and pen; trackpads can swipe.

   dragGallery(el, { track: ".track", friction: .94, lean: 6 })              */
import { reduced } from "../core/util.js";

export function dragGallery(el, { track = ":scope > *", friction = .94, lean = 6 } = {}) {
  const row = el.querySelector(track);
  el.style.overflow = "hidden"; el.style.touchAction = "pan-y"; el.style.cursor = "grab";
  el.style.minWidth = "0"; el.style.width = "100%"; el.style.maxWidth = "100%";   // never grow to fit the row, in any grid or flex parent
  row.style.willChange = "transform"; row.style.userSelect = "none";
  row.querySelectorAll("img, a").forEach(n => n.setAttribute("draggable", "false"));
  const kids = [...row.children];
  let x = 0, v = 0, min = 0, down = false, startX = 0, startPos = 0, lastX = 0, lastT = 0, moved = 0, raf = 0;
  const bounds = () => { min = Math.min(0, el.clientWidth - row.scrollWidth); };
  const render = () => {
    row.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    if (!reduced()) { const s = Math.max(-lean, Math.min(lean, -v * .35)); kids.forEach(k => { k.style.transform = `skewX(${s.toFixed(2)}deg)`; }); }
  };
  const rubber = (p) => p > 0 ? p * .35 : p < min ? min + (p - min) * .35 : p;
  const glide = () => {
    raf = 0;
    if (!down) {
      v *= friction; x += v;
      if (x > 0) { x -= x * .15; v *= .6; if (x < .5) x = 0; }                                  // spring back at the ends
      else if (x < min) { x += (min - x) * .15; v *= .6; if (min - x < .5) x = min; }
      if (Math.abs(v) < .05 && x <= 0 && x >= min) { v = 0; render(); return; }
    }
    render(); raf = requestAnimationFrame(glide);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(glide); };
  const onDown = e => { if (e.button > 0) return; down = true; moved = 0; startX = lastX = e.clientX; startPos = x; lastT = performance.now(); v = 0; el.style.cursor = "grabbing"; try { el.setPointerCapture(e.pointerId); } catch {} kick(); };
  const onMove = e => {
    if (!down) return;
    const now = performance.now(), dx = e.clientX - lastX;
    moved = Math.max(moved, Math.abs(e.clientX - startX));
    x = rubber(startPos + e.clientX - startX);
    v = dx / Math.max(1, now - lastT) * 16;                                // px per frame
    lastX = e.clientX; lastT = now;
  };
  const onUp = () => { if (!down) return; down = false; el.style.cursor = "grab"; if (reduced()) v = 0; kick(); };
  const onClick = e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } };        // a drag is not a click
  const onWheel = e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); x = rubber(x - e.deltaX); v = -e.deltaX * .3; kick(); };
  el.addEventListener("pointerdown", onDown); el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp); el.addEventListener("pointercancel", onUp);
  el.addEventListener("click", onClick, true); el.addEventListener("wheel", onWheel, { passive: false });
  const ro = new ResizeObserver(() => { bounds(); x = Math.max(min, Math.min(0, x)); render(); }); ro.observe(el); ro.observe(row);
  bounds(); render();
  return { destroy() { cancelAnimationFrame(raf); ro.disconnect(); ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((t, i) => el.removeEventListener(t, [onDown, onMove, onUp, onUp][i]));
    el.removeEventListener("click", onClick, true); el.removeEventListener("wheel", onWheel); } };
}
