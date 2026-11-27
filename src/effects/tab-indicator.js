/* Tab Indicator — a pill that slides behind the hovered tab and settles back
   on the active one. Clicking a tab makes it active. For navs, tabs and
   segmented controls.

   tabIndicator(nav, { items: "a, button", color: "#EE4B2B", follow: "hover" | "active" })   */
import { reduced, EASE } from "../core/util.js";

export function tabIndicator(nav, { items = "a, button", color = "#EE4B2B", radius = "999px", follow = "hover", activeClass = "is-active", onChange } = {}) {
  if (getComputedStyle(nav).position === "static") nav.style.position = "relative";
  const tabs = [...nav.querySelectorAll(items)];
  tabs.forEach(t => { t.style.position = "relative"; t.style.zIndex = "1"; });
  const pill = document.createElement("span");
  pill.setAttribute("aria-hidden", "true");
  Object.assign(pill.style, { position: "absolute", left: "0", top: "0", zIndex: "0", borderRadius: radius, background: color, pointerEvents: "none",
    transition: reduced() ? "none" : `transform .5s ${EASE.arrive}, width .5s ${EASE.arrive}, height .5s ${EASE.arrive}, opacity .2s` });
  nav.prepend(pill);
  let active = tabs.find(t => t.classList.contains(activeClass) || t.getAttribute("aria-selected") === "true") || tabs[0];
  const moveTo = t => {
    if (!t) { pill.style.opacity = "0"; return; }
    pill.style.opacity = "1";
    pill.style.width = t.offsetWidth + "px"; pill.style.height = t.offsetHeight + "px";
    pill.style.transform = `translate(${t.offsetLeft}px, ${t.offsetTop}px)`;
  };
  const setActive = t => {
    tabs.forEach(x => { x.classList.toggle(activeClass, x === t); if (x.getAttribute("role") === "tab") x.setAttribute("aria-selected", x === t); });
    active = t; moveTo(t); onChange?.(t, tabs.indexOf(t));
  };
  const onOver = e => { const t = e.target.closest(items); if (follow === "hover" && t && tabs.includes(t)) moveTo(t); };
  const onLeave = () => moveTo(active);
  const onClick = e => { const t = e.target.closest(items); if (t && tabs.includes(t)) setActive(t); };
  nav.addEventListener("pointerover", onOver); nav.addEventListener("pointerleave", onLeave); nav.addEventListener("click", onClick);
  nav.addEventListener("focusin", onOver);
  const ro = new ResizeObserver(() => moveTo(active)); ro.observe(nav);
  const prev = pill.style.transition; pill.style.transition = "none"; moveTo(active); pill.offsetWidth; pill.style.transition = prev;
  return { setActive: i => setActive(tabs[i]), destroy() { ro.disconnect(); pill.remove(); nav.removeEventListener("pointerover", onOver); nav.removeEventListener("pointerleave", onLeave); nav.removeEventListener("click", onClick); nav.removeEventListener("focusin", onOver); } };
}
