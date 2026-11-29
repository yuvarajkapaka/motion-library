/* Morph Text — words melt into one another: the old word blurs and fades
   while the new one condenses out of it, sharpened by a threshold filter so
   the two look like liquid blending. Holds each word, then morphs on.

   morphText(el, { words: ["design", "build", "ship"], hold: 1500, morph: 1100, align: "center" | "start" })
   The element reserves the width of its longest word, so text around it never shifts.   */
import { reduced } from "../core/util.js";

let filterReady = false;
function addFilter() {
  if (filterReady) return; filterReady = true;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true"); svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  svg.innerHTML = '<filter id="mx-goo"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140"/></filter>';
  document.body.append(svg);
}

export function morphText(el, { words, hold = 1500, morph = 1100, align = "center" } = {}) {
  words = words || (el.dataset.words || el.textContent).split(",").map(s => s.trim()).filter(Boolean);
  el.setAttribute("aria-label", words.join(", "));
  el.textContent = "";
  el.style.display = "inline-grid";
  const mk = () => { const s = document.createElement("span"); s.setAttribute("aria-hidden", "true"); s.style.cssText = `grid-area:1/1;white-space:nowrap;justify-self:${align}`; el.append(s); return s; };
  const a = mk(), b = mk();
  let i = 0;
  // Reserve the widest word's width (no layout shift when words change); re-measure once fonts load.
  // All words are measured in one layout pass, in the next frame, so setup never forces extra layouts.
  const reserve = () => {
    const probes = words.map(w => { const p = document.createElement("span"); p.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap"; p.textContent = w; el.append(p); return p; });
    el.style.minWidth = Math.ceil(Math.max(...probes.map(p => p.getBoundingClientRect().width))) + "px";
    probes.forEach(p => p.remove());
  };
  requestAnimationFrame(reserve); document.fonts?.ready.then(() => requestAnimationFrame(reserve));
  a.textContent = words[0]; b.textContent = words[1 % words.length]; b.style.opacity = "0";
  if (reduced() || words.length < 2) {
    const id = setInterval(() => { i = (i + 1) % words.length; a.textContent = words[i]; }, hold + morph);
    return { destroy() { clearInterval(id); } };
  }
  addFilter();
  const look = (s, f) => { s.style.filter = `blur(${Math.min(8 / Math.max(f, 1e-4) - 8, 100).toFixed(2)}px)`; s.style.opacity = `${(Math.pow(f, .4) * 100).toFixed(1)}%`; };
  let phase = "hold", t0 = performance.now(), raf = 0;
  const tick = now => {
    raf = requestAnimationFrame(tick);
    if (phase === "hold") {
      if (now - t0 < hold) return;
      phase = "morph"; t0 = now; el.style.filter = "url(#mx-goo)";          // the threshold only while melting, so held words stay crisp
    }
    const f = Math.min(1, (now - t0) / morph);
    look(b, f); look(a, 1 - f);
    if (f === 1) {
      i = (i + 1) % words.length;
      a.textContent = words[i]; b.textContent = words[(i + 1) % words.length];
      a.style.filter = ""; a.style.opacity = "1"; b.style.opacity = "0";
      el.style.filter = ""; phase = "hold"; t0 = now;
    }
  };
  const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { t0 = performance.now(); raf = requestAnimationFrame(tick); } });
  io.observe(el);
  return { destroy() { io.disconnect(); cancelAnimationFrame(raf); } };
}
