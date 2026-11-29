/* Check List — ticking a box feels good: the box pops, a tick draws itself
   in, and a line strikes through the label from left to right as the item
   dims. Unticking runs it all backwards. The real checkbox stays in place
   underneath, so keyboards and screen readers work as normal.

   checkList(listEl, { color: "#EE4B2B" })
   Markup: <label><input type="checkbox"> Buy milk</label> per item.          */
import { reduced, EASE } from "../core/util.js";

export function checkList(root, { color = "#EE4B2B", size = 22, dim = .45 } = {}) {
  const still = reduced(), NS = "http://www.w3.org/2000/svg";
  const rows = [...root.querySelectorAll("label")].filter(l => l.querySelector("input[type=checkbox]"));
  const parts = rows.map(label => {
    const input = label.querySelector("input");
    label.style.cssText += ";position:relative;display:flex;align-items:center;gap:14px;cursor:pointer";
    input.style.cssText = `position:absolute;left:0;top:50%;width:${size}px;height:${size}px;margin:0;translate:0 -50%;opacity:0;cursor:pointer`;
    const box = document.createElementNS(NS, "svg");
    box.setAttribute("viewBox", "0 0 24 24"); box.setAttribute("aria-hidden", "true");
    box.style.cssText = `flex:none;width:${size}px;height:${size}px;overflow:visible;pointer-events:none`;
    box.innerHTML = `<rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="2"/>
      <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="${color}" opacity="0"/>
      <path d="M6.5 12.5l3.6 3.6 7.6-8.2" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
    input.after(box);
    const text = document.createElement("span"); text.style.cssText = "position:relative;transition:opacity .4s";
    [...label.childNodes].filter(n => n !== input && n !== box).forEach(n => text.append(n));
    const strike = document.createElement("i");
    strike.setAttribute("aria-hidden", "true");
    strike.style.cssText = `position:absolute;left:-2px;right:-2px;top:55%;height:2px;background:${color};border-radius:2px;transform-origin:left;transform:scaleX(0)`;
    text.append(strike); label.append(text);
    const [, fill, tick] = box.children;
    const paint = (on, animate) => {
      text.style.opacity = on ? String(dim) : "1";
      if (!animate || still) { fill.setAttribute("opacity", on ? 1 : 0); tick.style.strokeDashoffset = on ? 0 : 1; strike.style.transform = `scaleX(${on ? 1 : 0})`; return; }
      const opt = { duration: on ? 420 : 260, easing: on ? EASE.arrive : EASE.exit, fill: "forwards" };
      fill.animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { ...opt, duration: 160 });
      tick.animate([{ strokeDashoffset: on ? 1 : 0 }, { strokeDashoffset: on ? 0 : 1 }], { ...opt, delay: on ? 80 : 0 });
      strike.style.transformOrigin = on ? "left" : "right";               // strikes in from the left, pulls out to the right
      strike.animate([{ transform: `scaleX(${on ? 0 : 1})` }, { transform: `scaleX(${on ? 1 : 0})` }], { ...opt, duration: on ? 520 : 300, delay: on ? 160 : 0 });
      if (on) box.animate([{ transform: "scale(1)" }, { transform: "scale(.82)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
    };
    const onChange = () => paint(input.checked, true);
    input.addEventListener("change", onChange);
    paint(input.checked, false);
    return { input, onChange };
  });
  return { destroy() { parts.forEach(p => p.input.removeEventListener("change", p.onChange)); } };
}
