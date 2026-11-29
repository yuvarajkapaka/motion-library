/* Card Expand — click a card and it opens out into a full panel, growing
   from exactly where the card sat; its details slide in once it lands.
   Close it (button, Escape or click outside the text) and it shrinks back
   into the card. The panel grows by clip-path, so nothing stretches.

   cardExpand(area, { cards: "[data-card]", radius: 14 })
   Each card holds a hidden <template data-detail> with the panel's content,
   and its image (if any) becomes the panel's backdrop.                     */
import { reduced, EASE } from "../core/util.js";

export function cardExpand(area, { cards = "[data-card]", radius = 14, duration = 650 } = {}) {
  if (getComputedStyle(area).position === "static") area.style.position = "relative";
  const list = [...area.querySelectorAll(cards)];
  const still = reduced();
  let panel = null, from = null, last = null;

  const inset = el => {                                                   // the card's box as clip-path insets inside the area
    const a = area.getBoundingClientRect(), b = el.getBoundingClientRect();
    return `inset(${b.top - a.top}px ${a.right - b.right}px ${a.bottom - b.bottom}px ${b.left - a.left}px round ${radius}px)`;
  };
  const open = card => {
    if (panel) return;
    from = card; last = document.activeElement;
    panel = document.createElement("div");
    panel.className = "ce-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", card.querySelector("h3, h4, b")?.textContent || "Details");
    const img = card.querySelector("img");
    panel.style.cssText = "position:absolute;inset:0;z-index:5;overflow:hidden;display:grid;align-content:end";
    if (img) panel.style.background = `linear-gradient(transparent 30%, rgba(0,0,0,.78)), center / cover no-repeat url("${img.currentSrc || img.src}")`;
    const body = document.createElement("div"); body.className = "ce-body";
    body.append(card.querySelector("template[data-detail]")?.content.cloneNode(true) || "");
    const close = document.createElement("button"); close.type = "button"; close.className = "ce-close"; close.textContent = "Close";
    close.addEventListener("click", shut);
    panel.append(body, close); area.append(panel);
    card.style.visibility = "hidden";
    if (!still) {
      panel.animate([{ clipPath: inset(card) }, { clipPath: `inset(0px 0px 0px 0px round 0px)` }], { duration, easing: EASE.arrive });
      body.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: duration * .45, easing: EASE.arrive, fill: "backwards" });
    }
    close.focus({ preventScroll: true });
  };
  function shut() {
    if (!panel) return;
    const p = panel, card = from; panel = null;
    const done = () => { p.remove(); card.style.visibility = ""; (last && document.contains(last) ? last : card).focus?.({ preventScroll: true }); };
    if (still) return done();
    p.querySelector(".ce-body").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" });
    p.animate([{ clipPath: `inset(0px 0px 0px 0px round 0px)` }, { clipPath: inset(card) }], { duration: duration * .8, easing: EASE.wipe, fill: "forwards" }).finished.then(done);
  }
  const onKey = e => { if (e.key === "Escape" && panel) shut(); };
  const onClick = e => {
    if (panel) { if (e.target === panel) shut(); return; }
    const c = e.target.closest(cards); if (c && list.includes(c)) open(c);
  };
  const onCardKey = e => { const c = e.target.closest(cards); if (c && list.includes(c) && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(c); } };
  list.forEach(c => { if (!c.hasAttribute("tabindex") && !/^(A|BUTTON)$/.test(c.tagName)) c.tabIndex = 0; c.setAttribute("role", c.getAttribute("role") || "button"); });
  area.addEventListener("click", onClick); area.addEventListener("keydown", onCardKey); addEventListener("keydown", onKey);
  return { open, close: shut, destroy() { area.removeEventListener("click", onClick); area.removeEventListener("keydown", onCardKey); removeEventListener("keydown", onKey); panel?.remove(); } };
}
