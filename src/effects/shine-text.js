/* Shine Text — a band of light sweeps across the letters, like a reflection
   sliding over polished metal. Loops every few seconds, or plays on hover.

   shineText(el, { shine: "#FFFFFF", every: 3200, trigger: "loop" | "hover" })   */
import { reduced } from "../core/util.js";

export function shineText(el, { shine = "#FFFFFF", width = 12, duration = 1400, every = 3200, trigger = "loop" } = {}) {
  const base = getComputedStyle(el).color;
  Object.assign(el.style, {
    backgroundImage: `linear-gradient(110deg, ${base} 0%, ${base} ${50 - width}%, ${shine} 50%, ${base} ${50 + width}%, ${base} 100%)`,
    backgroundSize: "250% 100%", backgroundPosition: "100% 0", backgroundClip: "text", webkitBackgroundClip: "text",
    color: "transparent", webkitTextFillColor: "transparent",
  });
  if (reduced()) return { play() {}, destroy() {} };
  const play = () => el.animate([{ backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0" }], { duration, easing: "cubic-bezier(.45, 0, .2, 1)" });
  let id = 0;
  const onEnter = () => play();
  if (trigger === "hover") el.addEventListener("pointerenter", onEnter);
  else { play(); id = setInterval(() => { if (!document.hidden) play(); }, every); }
  return { play, destroy() { clearInterval(id); el.removeEventListener("pointerenter", onEnter); } };
}
