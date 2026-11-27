/* Image Slider — a full-bleed slideshow whose slides arrive through a shape:
   a wipe, a growing circle, or a split from the centre. The incoming image
   settles from a slight zoom while the outgoing one drifts away. Autoplays
   with a progress line, pauses on hover, and takes arrows and swipes.

   const s = imageSlider(el, { style: "wipe" | "circle" | "split", interval: 5000 });
   s.next(); s.prev(); s.go(2); s.setStyle("circle")                          */
import { reduced, EASE } from "../core/util.js";

export function imageSlider(el, { slides = ":scope > figure", style = "wipe", interval = 5000, autoplay = true, duration = 1100, onChange } = {}) {
  const list = [...el.querySelectorAll(slides)];
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.overflow = "hidden"; el.tabIndex = el.tabIndex < 0 ? 0 : el.tabIndex;
  el.setAttribute("role", "region"); el.setAttribute("aria-roledescription", "carousel");
  list.forEach((s, i) => { Object.assign(s.style, { position: "absolute", inset: "0", margin: "0", visibility: i ? "hidden" : "visible", zIndex: i ? "1" : "2" }); s.setAttribute("aria-hidden", i ? "true" : "false"); });
  const bar = document.createElement("div");
  Object.assign(bar.style, { position: "absolute", left: "0", bottom: "0", height: "3px", width: "100%", background: "currentColor", transformOrigin: "0 50%", transform: "scaleX(0)", zIndex: "5", opacity: ".85" });
  el.append(bar);
  let cur = 0, busy = false, kind = style, elapsed = 0, last = 0, paused = false, visible = true, raf = 0;
  const shape = (k, dir) => k === "circle" ? ["circle(0% at 50% 50%)", "circle(75% at 50% 50%)"]
    : k === "split" ? ["inset(0 50% 0 50%)", "inset(0 0% 0 0%)"]
    : dir > 0 ? ["inset(0 0 0 100%)", "inset(0 0 0 0%)"] : ["inset(0 100% 0 0)", "inset(0 0% 0 0)"];
  const go = async (i, dir = i > cur ? 1 : -1) => {
    i = (i + list.length) % list.length;
    if (busy || i === cur) return; busy = true; elapsed = 0;
    const from = list[cur], to = list[i];
    to.style.visibility = "visible"; to.style.zIndex = "3"; to.setAttribute("aria-hidden", "false");
    if (!reduced()) {
      const [a, b] = shape(kind, dir);
      const img = to.querySelector("img"), old = from.querySelector("img"), cap = to.querySelector("figcaption");
      img?.animate([{ transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: duration * 1.3, easing: EASE.arrive });
      old?.animate([{ transform: "translateX(0) scale(1)" }, { transform: `translateX(${-dir * 6}%) scale(1.06)` }], { duration, easing: EASE.wipe });
      cap?.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: duration * .45, easing: EASE.arrive, fill: "backwards" });
      await to.animate([{ clipPath: a }, { clipPath: b }], { duration, easing: EASE.wipe }).finished.catch(() => {});
    }
    from.style.visibility = "hidden"; from.style.zIndex = "1"; from.setAttribute("aria-hidden", "true"); to.style.zIndex = "2";
    cur = i; busy = false; onChange?.(i);
  };
  const tick = now => {
    raf = requestAnimationFrame(tick);
    const dt = last ? now - last : 0; last = now;
    if (!autoplay || paused || busy || !visible) return;
    elapsed += dt;
    bar.style.transform = `scaleX(${Math.min(1, elapsed / interval).toFixed(4)})`;
    if (elapsed >= interval) go(cur + 1, 1);
  };
  const onKey = e => { if (e.key === "ArrowRight") go(cur + 1, 1); if (e.key === "ArrowLeft") go(cur - 1, -1); };
  let sx = null;
  const onDown = e => { sx = e.clientX; };
  const onUp = e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) go(cur + (e.clientX < sx ? 1 : -1), e.clientX < sx ? 1 : -1); sx = null; };
  const pause = () => { paused = true; }, resume = () => { paused = false; };
  el.addEventListener("keydown", onKey); el.addEventListener("pointerdown", onDown); el.addEventListener("pointerup", onUp);
  el.addEventListener("pointerenter", pause); el.addEventListener("pointerleave", resume); el.addEventListener("focusin", pause); el.addEventListener("focusout", resume);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); last = 0; if (visible && !reduced()) raf = requestAnimationFrame(tick); }); io.observe(el);
  if (reduced()) autoplay = false;
  return { next: () => go(cur + 1, 1), prev: () => go(cur - 1, -1), go, setStyle: k => { kind = k; },
    destroy() { cancelAnimationFrame(raf); io.disconnect(); bar.remove(); el.removeEventListener("keydown", onKey); el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointerup", onUp); } };
}
