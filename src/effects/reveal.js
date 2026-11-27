/* Reveal — show an image or block as it scrolls in, three ways:
     "curtain": a coloured panel slides off the content, then the content settles
     "mask":    the content opens downward through a clip mask, image scaling down from 1.15
     "wipe":    the content wipes open from left to right
   reveal(el, { mode: "curtain", color: "#EE4B2B", duration: 1200 })          */
import { inView, reduced, EASE } from "../core/util.js";

export function reveal(el, { mode = "mask", color = "#EE4B2B", duration = 1200, delay = 0, trigger = "view" } = {}) {
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.overflow = "hidden";
  const media = el.querySelector("img, video, canvas, picture") || el.firstElementChild;
  let curtain = null;
  if (mode === "curtain") {
    curtain = document.createElement("div");
    curtain.setAttribute("aria-hidden", "true");
    curtain.style.cssText = `position:absolute;inset:0;background:${color};transform-origin:right;z-index:2`;
    el.append(curtain);
  }
  // Hidden states keep a zero-size sliver at the top/left edge: a fully clipped element reports 0% visible
  // to IntersectionObserver, so we trigger on threshold 0 as soon as that edge scrolls in.
  const hidden = { mask: "inset(0 0 100% 0)", wipe: "inset(0 100% 0 0)", curtain: "inset(0 0 0 0)" }[mode];
  if (!reduced()) el.style.clipPath = hidden;
  else curtain?.remove();

  const play = () => {
    if (reduced()) { el.style.clipPath = ""; return; }
    if (mode === "curtain") {
      el.style.clipPath = "";
      curtain.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration, delay, easing: EASE.wipe, fill: "forwards" });
      media?.animate([{ transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: duration * 1.4, delay, easing: EASE.arrive, fill: "backwards" });
      return;
    }
    el.animate([{ clipPath: hidden }, { clipPath: "inset(0 0 0 0)" }], { duration, delay, easing: EASE.wipe, fill: "forwards" })
      .onfinish = () => { el.style.clipPath = ""; };
    media?.animate([{ transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: duration * 1.4, delay, easing: EASE.arrive, fill: "backwards" });
  };
  if (trigger === "now") play(); else inView(el, play, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
  return { play };
}
