/* Typewriter — types out a line with a blinking caret. Can cycle through
   several phrases, deleting and retyping, with human-ish timing.

   typewriter(el, { phrases: ["builds apps.", "ships AI tools.", "loves type."], loop: true })
   With no phrases it types the element's own text once.                    */
import { inView, reduced } from "../core/util.js";

export function typewriter(el, { phrases, speed = 55, deleteSpeed = 30, hold = 1600, loop = true, caret = true, trigger = "view" } = {}) {
  const list = phrases && phrases.length ? phrases : [el.textContent.trim()];
  el.setAttribute("aria-label", list.join(", ")); el.setAttribute("aria-live", "off");
  const text = document.createElement("span"); text.setAttribute("aria-hidden", "true");
  const bar = document.createElement("span"); bar.setAttribute("aria-hidden", "true"); bar.textContent = caret ? "|" : "";
  bar.style.cssText = "display:inline-block;margin-left:.05em;font-weight:300;animation:mx-caret 1s steps(1) infinite";
  if (!document.getElementById("mx-caret-css")) { const s = document.createElement("style"); s.id = "mx-caret-css"; s.textContent = "@keyframes mx-caret{50%{opacity:0}}@media (prefers-reduced-motion:reduce){[aria-hidden][style*=mx-caret]{animation:none}}"; document.head.append(s); }
  el.textContent = ""; el.append(text, bar);
  if (reduced()) { text.textContent = list[0]; return { play() {}, destroy() {} }; }
  let stopped = false, timer = 0;
  const wait = ms => new Promise(r => { timer = setTimeout(r, ms); });
  const run = async () => {
    let i = 0;
    do {
      const p = list[i % list.length];
      for (let k = 1; k <= p.length && !stopped; k++) { text.textContent = p.slice(0, k); await wait(speed * (p[k - 1] === " " ? 1.6 : .7 + Math.random() * .6)); }
      if (stopped || (!loop && i === list.length - 1)) break;
      await wait(hold);
      for (let k = p.length; k >= 0 && !stopped; k--) { text.textContent = p.slice(0, k); await wait(deleteSpeed); }
      await wait(300); i++;
    } while (!stopped && (loop || i < list.length));
  };
  const play = () => { stopped = false; run(); };
  if (trigger === "now") play(); else inView(el, play);
  return { play, destroy() { stopped = true; clearTimeout(timer); } };
}
