/* Glitch — a short burst of RGB split and sliced, jittering scanlines,
   then clean again. Fires on hover (default) or every few seconds.
   Bursts are brief on purpose: a constant glitch is tiring to look at.

   glitch(el, { trigger: "hover" | "interval" | "now", every: 4000, burst: 420 })   */
import { reduced } from "../core/util.js";

let styled = false;
const injectCSS = () => {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `
.mx-glitch{position:relative;display:inline-block}
.mx-glitch::before,.mx-glitch::after{content:attr(data-text);position:absolute;inset:0;opacity:0;pointer-events:none}
.mx-glitch.on::before{opacity:.9;color:#00E5FF;mix-blend-mode:screen;animation:mx-g1 .42s steps(2,end) both}
.mx-glitch.on::after{opacity:.9;color:#FF2A4B;mix-blend-mode:screen;animation:mx-g2 .42s steps(2,end) both}
.mx-glitch.on{animation:mx-g0 .42s steps(3,end) both}
@keyframes mx-g0{20%{transform:translate(-2px,1px)}40%{transform:translate(2px,-1px)}60%{transform:translate(-1px,0)}80%{transform:translate(1px,1px)}}
@keyframes mx-g1{0%{clip-path:inset(10% 0 70% 0);transform:translate(-4px)}25%{clip-path:inset(55% 0 20% 0);transform:translate(5px)}50%{clip-path:inset(30% 0 45% 0);transform:translate(-3px)}75%{clip-path:inset(80% 0 5% 0);transform:translate(3px)}100%{clip-path:inset(40% 0 40% 0);transform:none}}
@keyframes mx-g2{0%{clip-path:inset(60% 0 15% 0);transform:translate(4px)}25%{clip-path:inset(5% 0 80% 0);transform:translate(-5px)}50%{clip-path:inset(70% 0 10% 0);transform:translate(3px)}75%{clip-path:inset(20% 0 60% 0);transform:translate(-3px)}100%{clip-path:inset(45% 0 45% 0);transform:none}}`;
  document.head.append(s);
};

export function glitch(el, { trigger = "hover", every = 4000, burst = 420 } = {}) {
  injectCSS();
  el.classList.add("mx-glitch"); el.dataset.text = el.textContent;
  if (reduced()) return { play() {}, destroy() {} };
  let t = 0, iv = 0;
  const play = () => { el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); clearTimeout(t); t = setTimeout(() => el.classList.remove("on"), burst); };
  if (trigger === "hover") el.addEventListener("pointerenter", play);
  else if (trigger === "interval") iv = setInterval(() => { if (!document.hidden) play(); }, every);
  else play();
  return { play, destroy() { clearInterval(iv); el.removeEventListener("pointerenter", play); } };
}
