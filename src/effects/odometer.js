/* Odometer — digits roll on vertical reels like a mechanical counter, each
   column landing a beat after the one to its right. Change the value later
   and the reels roll to the new number.

   const odo = odometer(el, { value: 2026 });   odo.set(4096);              */
import { inView, reduced, EASE } from "../core/util.js";

export function odometer(el, { value = parseInt(el.textContent.replace(/\D/g, ""), 10) || 0, duration = 1800, stagger = 90, trigger = "view" } = {}) {
  el.setAttribute("aria-label", String(value)); el.setAttribute("role", "img");
  el.style.display = "inline-flex"; el.style.fontVariantNumeric = "tabular-nums";
  el.textContent = "";
  let reels = [];
  const build = digits => {
    el.textContent = ""; reels = [];
    [...digits].forEach(() => {
      const win = document.createElement("span"); win.setAttribute("aria-hidden", "true");
      win.style.cssText = "display:inline-block;height:1em;line-height:1;overflow:hidden";
      const strip = document.createElement("span"); strip.style.cssText = "display:flex;flex-direction:column";
      for (let k = 0; k < 20; k++) { const d = document.createElement("span"); d.textContent = k % 10; d.style.height = "1em"; strip.append(d); }   // two loops of 0-9
      win.append(strip); el.append(win); reels.push(strip);
    });
  };
  const set = v => {
    const s = String(Math.max(0, Math.round(v)));
    if (reels.length !== s.length) build(s);
    el.setAttribute("aria-label", s);
    [...s].forEach((ch, i) => {
      const d = +ch, strip = reels[i], target = `translateY(-${10 + d}em)`;   // land on the second loop so it always rolls forward
      if (reduced()) { strip.style.transform = target; return; }
      strip.animate([{ transform: "translateY(0)" }, { transform: target }], { duration: duration + (s.length - 1 - i) * stagger, easing: EASE.arrive, fill: "forwards" });
    });
  };
  build(String(value));
  if (reduced() || trigger === "now") set(value); else { reels.forEach(r => { r.style.transform = "translateY(0)"; }); inView(el, () => set(value), { threshold: .6 }); }
  return { set, play: () => set(value) };
}
