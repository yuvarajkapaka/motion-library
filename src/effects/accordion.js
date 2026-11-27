/* Accordion — native <details> panels that open and close smoothly instead
   of snapping. Keeps the built-in keyboard and screen-reader behaviour.
   With single: true, opening one closes the others (an FAQ).

   accordion(container, { single: true, duration: 420 })
   Markup: <details><summary>Question</summary><div>Answer</div></details>   */
import { reduced, EASE } from "../core/util.js";

export function accordion(root, { single = false, duration = 420 } = {}) {
  const panels = [...root.querySelectorAll("details")];
  const running = new Map();
  panels.forEach(d => { d.style.overflow = "hidden"; d.dataset.acc = d.open ? "open" : "closed"; });
  const heightWhen = (d, open) => {                         // measure the closed or open height synchronously
    const was = d.open, h = d.style.height;
    d.style.height = "auto"; d.open = open;
    const out = d.offsetHeight;
    d.open = was; d.style.height = h;
    return out;
  };
  const animate = (d, open) => {
    if (reduced()) { d.open = open; return; }
    const start = d.offsetHeight;
    running.get(d)?.cancel();
    const end = heightWhen(d, open);
    d.open = true;                                          // keep content visible while closing
    const a = d.animate({ height: [start + "px", end + "px"] }, { duration, easing: open ? EASE.arrive : EASE.wipe });
    const body = d.querySelector(":scope > :not(summary)");
    if (open && body) body.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration, easing: EASE.arrive });
    running.set(d, a);
    a.onfinish = () => { d.open = open; running.delete(d); };
  };
  const onClick = e => {
    const s = e.target.closest("summary"); if (!s || !root.contains(s)) return;
    const d = s.parentElement; e.preventDefault();
    const opening = d.dataset.acc !== "open";               // intended state, so a click mid-animation reverses it
    if (single && opening) panels.forEach(p => { if (p !== d && p.dataset.acc === "open") { p.dataset.acc = "closed"; animate(p, false); } });
    d.dataset.acc = opening ? "open" : "closed";
    animate(d, opening);
  };
  root.addEventListener("click", onClick);
  return { destroy() { root.removeEventListener("click", onClick); } };
}
