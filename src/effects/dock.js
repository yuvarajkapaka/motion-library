/* Dock — icons swell as the cursor passes over them, like the macOS dock;
   neighbours grow a little and slide aside so nothing overlaps. A label
   pops up over the icon under the cursor.

   dock(bar, { items: ":scope > *", max: 1.8, range: 150 })
   Give each item aria-label or data-label for the tooltip.                  */
import { reduced, finePointer } from "../core/util.js";

export function dock(bar, { items = ":scope > *", max = 1.8, range = 150 } = {}) {
  const icons = [...bar.querySelectorAll(items)];
  icons.forEach(i => { i.style.transformOrigin = "50% 100%"; i.style.willChange = "transform"; });
  if (reduced() || !finePointer()) return { destroy() {} };
  const tip = document.createElement("span");
  Object.assign(tip.style, { position: "absolute", left: "0", bottom: "100%", padding: "5px 10px", borderRadius: "6px", background: "rgba(20,20,20,.9)", color: "#fff", font: "600 12px system-ui, sans-serif",
    whiteSpace: "nowrap", pointerEvents: "none", opacity: "0", transition: "opacity .15s", translate: "-50% -10px" });
  if (getComputedStyle(bar).position === "static") bar.style.position = "relative";
  bar.append(tip);
  const scale = icons.map(() => 1);
  let mx = null, raf = 0, centres = [], w = 0;
  const measure = () => { const b = bar.getBoundingClientRect(); centres = icons.map(i => { const r = i.getBoundingClientRect(); return r.left - b.left + r.width / 2; }); w = icons[0].offsetWidth; };
  const tick = () => {
    let moving = false;
    icons.forEach((icon, i) => {
      const d = mx === null ? Infinity : Math.abs(mx - centres[i]);
      const target = d < range ? 1 + (max - 1) * Math.cos((d / range) * Math.PI / 2) ** 2 : 1;
      const s = scale[i] + (target - scale[i]) * .22;
      if (Math.abs(s - scale[i]) > .001) moving = true;
      scale[i] = s;
    });
    // Shift icons so the extra width spreads out from the cursor instead of overlapping.
    const extra = scale.map(s => (s - 1) * w), total = extra.reduce((a, b) => a + b, 0);
    let run = 0, best = -1, bestS = 1.05;
    icons.forEach((icon, i) => {
      const shift = run + extra[i] / 2 - total / 2; run += extra[i];
      icon.style.transform = `translateX(${shift.toFixed(2)}px) scale(${scale[i].toFixed(3)})`;
      if (scale[i] > bestS) { bestS = scale[i]; best = i; }
    });
    if (best >= 0) { tip.textContent = icons[best].dataset.label || icons[best].getAttribute("aria-label") || ""; tip.style.left = centres[best] + (extra.slice(0, best).reduce((a, b) => a + b, 0) + extra[best] / 2 - total / 2) + "px"; tip.style.bottom = `${w * scale[best] + 10}px`; tip.style.opacity = tip.textContent ? "1" : "0"; }
    else tip.style.opacity = "0";
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const onMove = e => { if (mx === null) measure(); mx = e.clientX - bar.getBoundingClientRect().left; kick(); };
  const onLeave = () => { mx = null; kick(); };
  bar.addEventListener("pointermove", onMove); bar.addEventListener("pointerleave", onLeave);
  return { destroy() { cancelAnimationFrame(raf); tip.remove(); bar.removeEventListener("pointermove", onMove); bar.removeEventListener("pointerleave", onLeave); } };
}
