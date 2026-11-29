/* Menu Overlay — a full menu that opens as a circle growing out of the
   menu button, then its links rise in one after another. Closing shrinks
   it back into the button. Handles aria-expanded, Escape, focus and
   link clicks. Style the panel yourself (position: fixed on a site).

   const menu = menuOverlay(button, panel, { links: "a", stagger: 60 })
   menu.open() / menu.close() / menu.toggle()
   The button gets .is-open while open, for a burger-to-cross morph in CSS.  */
import { reduced, EASE } from "../core/util.js";

export function menuOverlay(button, panel, { links = "a", stagger = 60, duration = 750 } = {}) {
  const items = [...panel.querySelectorAll(links)];
  let isOpen = false, anims = [];
  if (panel.id) button.setAttribute("aria-controls", panel.id);
  button.setAttribute("aria-expanded", "false");
  panel.style.visibility = "hidden";
  const origin = () => {
    const b = button.getBoundingClientRect(), p = panel.getBoundingClientRect();
    const x = b.left + b.width / 2 - p.left, y = b.top + b.height / 2 - p.top;
    return { x, y, R: Math.hypot(Math.max(x, p.width - x), Math.max(y, p.height - y)) };
  };
  const cancel = () => { anims.forEach(a => a.cancel()); anims = []; };

  const open = () => {
    if (isOpen) return; isOpen = true; cancel();
    button.setAttribute("aria-expanded", "true"); button.classList.add("is-open");
    panel.style.visibility = "visible";
    if (!reduced()) {
      const { x, y, R } = origin();
      anims.push(panel.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], { duration, easing: EASE.wipe, fill: "both" }));
      items.forEach((a, i) => anims.push(a.animate([{ opacity: 0, transform: "translateY(60%)" }, { opacity: 1, transform: "none" }],
        { duration: 800, delay: duration * .35 + i * stagger, easing: EASE.arrive, fill: "backwards" })));
    }
    items[0]?.focus({ preventScroll: true });
  };
  const close = ({ focus = true } = {}) => {
    if (!isOpen) return; isOpen = false; cancel();
    button.setAttribute("aria-expanded", "false"); button.classList.remove("is-open");
    if (focus) button.focus({ preventScroll: true });
    if (reduced()) { panel.style.visibility = "hidden"; return; }
    const { x, y, R } = origin();
    const a = panel.animate([{ clipPath: `circle(${R}px at ${x}px ${y}px)` }, { clipPath: `circle(0px at ${x}px ${y}px)` }], { duration: duration * .75, easing: EASE.wipe, fill: "both" });
    anims.push(a);
    a.finished.then(() => { if (!isOpen) { panel.style.visibility = "hidden"; a.cancel(); } }).catch(() => {});
  };
  const toggle = () => (isOpen ? close() : open());
  const onKey = e => { if (e.key === "Escape" && isOpen) close(); };
  const onLink = e => { if (e.target.closest(links)) close({ focus: false }); };
  button.addEventListener("click", toggle);
  document.addEventListener("keydown", onKey);
  panel.addEventListener("click", onLink);
  return { open, close, toggle, get isOpen() { return isOpen; },
    destroy() { cancel(); button.removeEventListener("click", toggle); document.removeEventListener("keydown", onKey); panel.removeEventListener("click", onLink); panel.style.visibility = ""; } };
}
