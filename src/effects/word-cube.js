/* Word Cube — words printed on the faces of a turning 3D block: every few
   seconds it rolls forward a quarter turn to show the next word, and its
   width eases to fit. A sturdier, more physical cousin of Morph Text.

   wordCube(el, { words: ["design", "build", "ship"], every: 2200, duration: 850 })
   Words can also come from data-words="design,build,ship".                 */
import { reduced } from "../core/util.js";

export function wordCube(el, { words, every = 2200, duration = 850 } = {}) {
  words = words || (el.dataset.words ? el.dataset.words.split(",").map(w => w.trim()) : [el.textContent.trim()]);
  el.setAttribute("aria-label", words.join(", "));
  el.textContent = "";
  Object.assign(el.style, { display: "inline-block", position: "relative", perspective: "800px", lineHeight: "1.15em", whiteSpace: "nowrap" });
  const prism = document.createElement("span");
  prism.setAttribute("aria-hidden", "true");
  prism.style.cssText = "position:absolute;inset:0;display:block;transform-style:preserve-3d";
  const faces = Array.from({ length: 4 }, (_, i) => {
    const f = document.createElement("span");
    f.style.cssText = `position:absolute;left:0;top:0;height:100%;white-space:nowrap;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateX(${-90 * i}deg) translateZ(var(--d))`;
    prism.append(f); return f;
  });
  el.append(prism);
  // A hidden copy of the word stays in the text flow, so the block sits on the same baseline as the words around it.
  const meter = document.createElement("span");
  meter.style.cssText = "visibility:hidden;white-space:nowrap"; meter.setAttribute("aria-hidden", "true");
  el.append(meter);
  const widthOf = w => { meter.textContent = w; return meter.getBoundingClientRect().width; };
  let k = 0, timer = 0;
  const depth = () => { el.style.setProperty("--d", el.getBoundingClientRect().height / 2 + "px"); };
  const pose = n => `translateZ(calc(var(--d) * -1)) rotateX(${90 * n}deg)`;
  faces[0].textContent = words[0];
  el.style.width = widthOf(words[0]) + "px"; depth(); prism.style.transform = pose(0);

  const step = () => {
    const next = k + 1, word = words[next % words.length];
    if (reduced()) { faces[0].textContent = word; el.style.width = widthOf(word) + "px"; k = next; return; }
    faces[next % 4].textContent = word;
    const w0 = el.getBoundingClientRect().width, w1 = widthOf(word);
    const easing = "cubic-bezier(.7, -0.1, .25, 1.25)";        // leans back, rolls, settles with a little overshoot
    prism.animate([{ transform: pose(k) }, { transform: pose(next) }], { duration, easing }).finished.then(() => {}, () => {});
    el.animate([{ width: w0 + "px" }, { width: w1 + "px" }], { duration, easing: "cubic-bezier(.65, 0, .35, 1)" });
    prism.style.transform = pose(next); el.style.width = w1 + "px";
    k = next;
  };
  const tick = () => { if (!document.hidden) step(); timer = setTimeout(tick, every); };
  timer = setTimeout(tick, every);
  const ro = new ResizeObserver(depth); ro.observe(el);
  return { next: step, destroy() { clearTimeout(timer); ro.disconnect(); el.textContent = words[k % words.length]; el.removeAttribute("aria-label"); } };
}
