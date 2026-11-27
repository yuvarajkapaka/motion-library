/* Scroll Zoom — a cinematic hero: the section pins, and as you scroll a
   small framed picture grows to fill the whole screen while the image inside
   settles from a slight zoom. A heading on top fades away as it opens.

   Markup: <section class="zoom"><div class="zoom-frame"><img …></div><h2 data-zoom-title>…</h2></section>
   scrollZoom(section, { frame: ".zoom-frame", length: 2.2, start: .32 })      */
import { reduced } from "../core/util.js";

export function scrollZoom(section, { frame = ".zoom-frame", title = "[data-zoom-title]", length = 2.2, start = .32, radius = 18 } = {}) {
  const box = section.querySelector(frame), media = box.querySelector("img, video"), head = section.querySelector(title);
  const sticky = document.createElement("div");
  sticky.style.cssText = "position:sticky;top:0;height:100vh;width:100%;overflow:hidden;display:grid;place-items:center";
  while (section.firstChild) sticky.append(section.firstChild);
  section.append(sticky);
  section.style.height = `${length * 100}vh`; section.style.position = "relative"; section.style.width = "100%";
  Object.assign(box.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", willChange: "clip-path" });   // explicit size: grid alignment would shrink it
  if (media) Object.assign(media.style, { width: "100%", height: "100%", objectFit: "cover", display: "block", willChange: "transform" });
  if (head) Object.assign(head.style, { position: "relative", zIndex: "2", pointerEvents: "none" });

  const set = p => {
    const e = 1 - (1 - p) ** 3;                                // ease out
    const ix = (1 - start) / 2 * 100 * (1 - e), iy = (1 - start * 1.25) / 2 * 100 * (1 - e);
    box.style.clipPath = `inset(${Math.max(0, iy).toFixed(2)}% ${ix.toFixed(2)}% round ${(radius * (1 - e)).toFixed(1)}px)`;
    if (media) media.style.transform = `scale(${(1.35 - .35 * e).toFixed(4)})`;
    if (head) { head.style.opacity = String(Math.max(0, 1 - p * 2.2)); head.style.transform = `translateY(${(-p * 60).toFixed(1)}px) scale(${(1 + p * .15).toFixed(3)})`; }
  };
  if (reduced()) {                                         // no pinning or zoom: one full-screen picture with its heading
    section.style.height = "100vh"; set(1);
    if (head) { head.style.opacity = "1"; head.style.transform = "none"; }
    return { destroy() {} };
  }
  let raf = 0;
  const update = () => {
    raf = 0;
    const b = section.getBoundingClientRect(), total = b.height - innerHeight;
    set(Math.min(1, Math.max(0, -b.top / Math.max(1, total))));
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
  update();
  return { destroy() { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); } };
}
