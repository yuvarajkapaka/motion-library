/* Flip Card — a card that turns over in 3D to show its back, with a small
   overshoot as it lands. Hover to flip on desktop; tap, click or press
   Enter anywhere. The first child is the front, the second the back.

   flipCard(cards, { trigger: "hover" | "click", axis: "y" | "x" })          */
import { reduced, finePointer } from "../core/util.js";

export function flipCard(cards, { trigger = "hover", axis = "y", duration = 800 } = {}) {
  const list = cards.length !== undefined ? [...cards] : [cards];
  const rot = axis === "x" ? "rotateX" : "rotateY";
  const offs = [];
  list.forEach(card => {
    const [front, back] = [...card.children];
    const inner = document.createElement("div");
    card.append(inner); inner.append(front, back);
    card.style.perspective = "1200px";
    if (!card.hasAttribute("tabindex")) card.tabIndex = 0;
    card.setAttribute("role", "button"); card.setAttribute("aria-pressed", "false");
    Object.assign(inner.style, { position: "relative", height: "100%", transformStyle: "preserve-3d", transition: reduced() ? "none" : `transform ${duration}ms cubic-bezier(.3, 1.35, .5, 1)` });
    [front, back].forEach(f => Object.assign(f.style, { backfaceVisibility: "hidden", webkitBackfaceVisibility: "hidden" }));
    Object.assign(front.style, { position: "relative", height: "100%" });
    Object.assign(back.style, { position: "absolute", inset: "0", transform: `${rot}(180deg)` });
    let flipped = false;
    const set = v => { flipped = v; inner.style.transform = v ? `${rot}(180deg)` : "none"; card.setAttribute("aria-pressed", String(v)); };
    const enter = () => set(true), leave = () => set(false), toggle = () => set(!flipped);
    const key = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } };
    if (trigger === "hover" && finePointer()) { card.addEventListener("pointerenter", enter); card.addEventListener("pointerleave", leave); }
    else card.addEventListener("click", toggle);
    card.addEventListener("keydown", key);
    offs.push(() => { card.removeEventListener("pointerenter", enter); card.removeEventListener("pointerleave", leave); card.removeEventListener("click", toggle); card.removeEventListener("keydown", key); });
  });
  return { destroy() { offs.forEach(f => f()); } };
}
