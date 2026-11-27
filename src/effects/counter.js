/* Counter — a number rolls up to its value when it scrolls into view,
   fast at first and easing into place.

   <b data-to="112">112</b>   counter(el, { to: 112, prefix: "~", suffix: "%", decimals: 0 })
   The element's own text is the no-JS fallback.                             */
import { inView, reduced } from "../core/util.js";

export function counter(el, { to = parseFloat(el.dataset.to || el.textContent.replace(/[^\d.]/g, "")) || 0, from = 0, duration = 1800, decimals = 0, prefix = el.dataset.prefix || "", suffix = el.dataset.suffix || "", trigger = "view" } = {}) {
  const fmt = v => prefix + v.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  el.style.fontVariantNumeric = "tabular-nums";
  const play = () => {
    if (reduced()) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / duration), e = 1 - Math.pow(1 - p, 4);   // ease-out quart
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!reduced()) el.textContent = fmt(from);
  if (trigger === "now") play(); else inView(el, play, { threshold: .5 });
  return { play };
}
