/* Toast Stack — notifications that pile up as a neat deck in a corner:
   the newest in front, older ones tucked behind, smaller and dimmer. Hover
   or focus the stack and it fans out into a list; timers pause while you
   read. Swipe a toast sideways, or press its close button, to dismiss it.

   const toasts = toastStack(host, { max: 3, duration: 4000 })
   toasts.push("Saved", { title: "Changes", tone: "accent" })
   host = the corner element (position it fixed in a real site).            */
import { reduced, EASE } from "../core/util.js";

export function toastStack(host, { max = 3, duration = 4000, gap = 10, peek = 12 } = {}) {
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  host.setAttribute("role", "region"); host.setAttribute("aria-label", host.getAttribute("aria-label") || "Notifications");
  const live = document.createElement("div");
  live.setAttribute("aria-live", "polite"); live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
  host.append(live);
  const still = reduced(), ease = EASE.arrive;
  let items = [], open = false;

  const layout = () => {
    let y = 0;
    items.forEach((t, i) => {
      const el = t.el, h = el.offsetHeight;
      const hidden = !open && i >= max;
      const ty = open ? -y : -i * peek, s = open ? 1 : 1 - i * .05;
      el.style.transform = `translate3d(${t.dx}px, ${ty}px, 0) scale(${s})`;
      el.style.opacity = hidden || t.gone ? "0" : String(open ? 1 : 1 - i * .18);
      el.style.zIndex = String(100 - i);
      el.style.pointerEvents = hidden ? "none" : "";
      y += h + gap;
    });
    host.style.setProperty("--stack-h", `${open ? y : (items[0]?.el.offsetHeight || 0) + Math.min(items.length - 1, max - 1) * peek}px`);
  };
  const remove = t => {
    if (t.gone) return; t.gone = true; clearTimeout(t.timer);
    t.el.style.transition = still ? "none" : `transform .35s ${ease}, opacity .25s linear`;
    t.el.style.transform = `translate3d(${t.dx || 0}px, 24px, 0) scale(.95)`; t.el.style.opacity = "0";
    setTimeout(() => { t.el.remove(); items = items.filter(x => x !== t); layout(); }, still ? 0 : 300);
  };
  const arm = t => { clearTimeout(t.timer); t.left = t.left ?? duration; t.start = performance.now(); t.timer = setTimeout(() => remove(t), t.left); };
  const pause = t => { clearTimeout(t.timer); t.left = Math.max(800, t.left - (performance.now() - t.start)); };

  const onEnter = () => { open = true; items.forEach(pause); layout(); };
  const onLeave = () => { if (host.contains(document.activeElement)) return; open = false; items.forEach(arm); layout(); };
  host.addEventListener("pointerenter", onEnter); host.addEventListener("pointerleave", onLeave);
  host.addEventListener("focusin", onEnter); host.addEventListener("focusout", () => setTimeout(onLeave));

  function push(message, { title = "", tone = "" } = {}) {
    const el = document.createElement("div");
    el.className = "toast-item" + (tone ? ` is-${tone}` : "");
    el.style.cssText = `position:absolute;left:0;right:0;bottom:0;transform-origin:50% 100%;touch-action:pan-y;will-change:transform;transition:${still ? "none" : `transform .5s ${ease}, opacity .35s linear`}`;
    el.innerHTML = `<div class="toast-text">${title ? `<b></b>` : ""}<span></span></div><button type="button" class="toast-x" aria-label="Dismiss">×</button>`;
    if (title) el.querySelector("b").textContent = title;
    el.querySelector("span").textContent = message;
    const t = { el, dx: 0 };
    el.querySelector(".toast-x").addEventListener("click", () => remove(t));
    let sx = 0, dragging = false;                                         // swipe sideways to dismiss
    el.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; dragging = true; sx = e.clientX; el.setPointerCapture(e.pointerId); el.style.transition = "none"; });
    el.addEventListener("pointermove", e => { if (!dragging) return; t.dx = e.clientX - sx; layout(); });
    const end = () => { if (!dragging) return; dragging = false; el.style.transition = `transform .5s ${ease}, opacity .35s linear`;
      if (Math.abs(t.dx) > 90) { t.dx = Math.sign(t.dx) * host.clientWidth; remove(t); } else { t.dx = 0; layout(); } };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    host.append(el);
    el.style.transform = "translate3d(0, 110%, 0) scale(.9)"; el.style.opacity = "0";
    el.getBoundingClientRect();                                           // start from below, then let layout() move it in
    items.unshift(t); layout();
    live.textContent = (title ? title + ". " : "") + message;
    if (!open) arm(t);
    return { dismiss: () => remove(t) };
  }
  return { push, destroy() { items.forEach(t => { clearTimeout(t.timer); t.el.remove(); }); items = []; live.remove(); host.removeEventListener("pointerenter", onEnter); host.removeEventListener("pointerleave", onLeave); } };
}
