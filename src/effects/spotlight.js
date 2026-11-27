/* Spotlight — cards light up where the cursor is: a soft glow follows the
   pointer inside each card and its border brightens near the pointer,
   even on neighbouring cards (one shared light across the group).

   spotlight(gridEl, { cards: ".card", color: "#EE4B2B", size: 320 })
   Cards should have a border-radius and a dark background for best effect.  */
import { reduced, finePointer } from "../core/util.js";

let styled = false;
export function spotlight(el, { cards = ":scope > *", color = "#EE4B2B", size = 320, strength = .22 } = {}) {
  const list = [...el.querySelectorAll(cards)];
  if (!styled) { styled = true; const s = document.createElement("style"); s.textContent = `
.mx-spot{position:relative;isolation:isolate}
.mx-spot::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1;opacity:var(--mx-o,0);transition:opacity .3s;
  background:radial-gradient(var(--mx-size) circle at var(--mx-x) var(--mx-y),rgb(var(--mx-c) / var(--mx-s)),transparent 70%)}
.mx-spot::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;padding:1px;opacity:var(--mx-o,0);transition:opacity .3s;
  background:radial-gradient(calc(var(--mx-size) * .7) circle at var(--mx-x) var(--mx-y),rgb(var(--mx-c) / .9),transparent 70%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}`; document.head.append(s); }
  const n = parseInt(color.slice(1), 16), rgb = `${n >> 16 & 255} ${n >> 8 & 255} ${n & 255}`;
  list.forEach(c => { c.classList.add("mx-spot"); c.style.setProperty("--mx-c", rgb); c.style.setProperty("--mx-size", size + "px"); c.style.setProperty("--mx-s", strength); });
  if (reduced() || !finePointer()) return { destroy() {} };
  const onMove = e => list.forEach(c => { const r = c.getBoundingClientRect(); c.style.setProperty("--mx-x", e.clientX - r.left + "px"); c.style.setProperty("--mx-y", e.clientY - r.top + "px"); c.style.setProperty("--mx-o", 1); });
  const onLeave = () => list.forEach(c => c.style.setProperty("--mx-o", 0));
  el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave);
  return { destroy() { el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); } };
}
