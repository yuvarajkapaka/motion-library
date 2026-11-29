/* Reorder List — drag an item and it lifts off the list; the others slide
   out of its way as it passes, and on release it settles into the gap.
   Keyboard: focus an item and press Alt + Up / Down to move it. The new
   order is announced to screen readers.

   reorderList(listEl, { items: ":scope > li", onChange: order => {…} })    */
import { reduced, EASE } from "../core/util.js";

export function reorderList(list, { items = ":scope > li", handle = null, onChange } = {}) {
  const still = reduced();
  const get = () => [...list.querySelectorAll(items)];
  const live = document.createElement("div");
  live.setAttribute("aria-live", "assertive"); live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
  list.after(live);
  get().forEach(el => { if (!el.hasAttribute("tabindex")) el.tabIndex = 0; el.style.touchAction = "none"; });
  let drag = null;

  const flip = (els, mutate) => {                                           // animate from old spots to new ones (FLIP)
    const before = new Map(els.map(el => [el, el.getBoundingClientRect().top]));
    mutate();
    if (still) return;
    els.forEach(el => { const d = before.get(el) - el.getBoundingClientRect().top; if (d) el.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 380, easing: EASE.arrive }); });
  };
  const announce = el => { const all = get(); live.textContent = `${el.textContent.trim()}, position ${all.indexOf(el) + 1} of ${all.length}`; onChange?.(all); };

  const down = e => {
    const el = e.target.closest(items.replace(":scope > ", "")); if (!el || !list.contains(el) || e.button > 0) return;
    if (handle && !e.target.closest(handle)) return;
    e.preventDefault();
    const all = get(), rects = all.map(x => x.getBoundingClientRect());
    const i = all.indexOf(el), slot = i ? rects[i].top - rects[i - 1].top : (rects[1] ? rects[1].top - rects[0].top : rects[0].height);
    drag = { el, all, rects, i, to: i, y0: e.clientY, slot };
    el.setPointerCapture(e.pointerId); el.classList.add("is-dragging");
    el.style.zIndex = "2"; el.style.position = "relative";
    all.forEach(x => { if (x !== el) x.style.transition = still ? "none" : `transform .32s ${EASE.arrive}`; });
  };
  const move = e => {
    if (!drag) return;
    const { el, all, rects, i, slot } = drag, dy = e.clientY - drag.y0;
    el.style.transform = `translateY(${dy}px) scale(1.02)`;
    const mid = rects[i].top + rects[i].height / 2 + dy;
    let to = i;                                                             // which slot the dragged item's middle is over
    rects.forEach((r, k) => { if (k < i && mid < r.top + r.height / 2) to = Math.min(to, k); if (k > i && mid > r.top + r.height / 2) to = Math.max(to, k); });
    drag.to = to;
    all.forEach((x, k) => { if (x === el) return; const shift = k > i && k <= to ? -slot : k < i && k >= to ? slot : 0; x.style.transform = shift ? `translateY(${shift}px)` : ""; });
  };
  const up = () => {
    if (!drag) return;
    const { el, all, i, to } = drag; drag = null;
    const start = el.getBoundingClientRect().top;
    all.forEach(x => { x.style.transition = ""; x.style.transform = ""; });
    if (to !== i) { const ref = all[to]; to > i ? ref.after(el) : ref.before(el); }
    el.classList.remove("is-dragging");
    const d = start - el.getBoundingClientRect().top;
    if (!still) el.animate([{ transform: `translateY(${d}px) scale(1.02)` }, { transform: "none" }], { duration: 420, easing: EASE.arrive }).finished.then(() => { el.style.zIndex = ""; });
    else el.style.zIndex = "";
    if (to !== i) announce(el);
  };
  const key = e => {
    const el = e.target.closest(items.replace(":scope > ", "")); if (!el || !e.altKey || !/^Arrow(Up|Down)$/.test(e.key)) return;
    e.preventDefault();
    const all = get(), i = all.indexOf(el), j = e.key === "ArrowUp" ? i - 1 : i + 1;
    if (j < 0 || j >= all.length) return;
    flip(all, () => (j < i ? all[j].before(el) : all[j].after(el)));
    el.focus(); announce(el);
  };
  list.addEventListener("pointerdown", down); list.addEventListener("pointermove", move);
  list.addEventListener("pointerup", up); list.addEventListener("pointercancel", up); list.addEventListener("keydown", key);
  return { destroy() { list.removeEventListener("pointerdown", down); list.removeEventListener("pointermove", move); list.removeEventListener("pointerup", up); list.removeEventListener("pointercancel", up); list.removeEventListener("keydown", key); live.remove(); } };
}
