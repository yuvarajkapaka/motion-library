/* Card Swipe — a deck of cards you flick away. Drag the top card; past the
   threshold it flies off with a spin and slides to the back of the deck,
   otherwise it springs home. Arrow keys and buttons work too.

   const deck = cardSwipe(stack, { threshold: 110, onSwipe: (card, dir) => {} });
   deck.next("left" | "right")                                               */
import { reduced, EASE } from "../core/util.js";

export function cardSwipe(stack, { items = ":scope > *", threshold = 110, onSwipe } = {}) {
  if (getComputedStyle(stack).position === "static") stack.style.position = "relative";
  stack.setAttribute("tabindex", stack.getAttribute("tabindex") ?? "0");
  const cards = () => [...stack.querySelectorAll(items)];
  cards().forEach(c => Object.assign(c.style, { position: "absolute", inset: "0", touchAction: "none", userSelect: "none" }));
  const restack = (animate = true) => cards().forEach((c, i) => {
    c.style.transition = animate && !reduced() ? `transform .55s ${EASE.arrive}, filter .55s` : "none";
    c.style.zIndex = String(100 - i);
    c.style.transform = i < 4 ? `translateY(${i * 14}px) scale(${1 - i * .05})` : `translateY(42px) scale(.85)`;
    c.style.filter = `brightness(${1 - Math.min(i, 3) * .15})`;
    c.style.pointerEvents = i === 0 ? "auto" : "none";
  });
  let busy = false;
  const fly = async (card, dir, x = 0, y = 0) => {
    busy = true;
    const out = dir === "right" ? 1 : -1;
    card.style.transition = "none";
    if (!reduced()) await card.animate([{ transform: `translate(${x}px, ${y}px) rotate(${x * .06}deg)` }, { transform: `translate(${out * innerWidth * .9}px, ${y - 60}px) rotate(${out * 28}deg)`, opacity: 0 }],
      { duration: 480, easing: "cubic-bezier(.3,.6,.4,1)" }).finished.catch(() => {});
    stack.append(card);                                       // back of the deck
    card.style.transform = "translateY(42px) scale(.85)";
    restack();
    onSwipe?.(card, dir);
    busy = false;
  };
  let drag = null;
  const onDown = e => {
    const top = cards()[0]; if (busy || !top.contains(e.target)) return;
    drag = { card: top, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; top.style.transition = "none";
    try { top.setPointerCapture(e.pointerId); } catch {}
  };
  const onMove = e => {
    if (!drag) return;
    drag.x = e.clientX - drag.x0; drag.y = (e.clientY - drag.y0) * .4;
    drag.card.style.transform = `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x * .06}deg)`;
  };
  const onUp = () => {
    if (!drag) return; const d = drag; drag = null;
    if (Math.abs(d.x) > threshold) fly(d.card, d.x > 0 ? "right" : "left", d.x, d.y);
    else { d.card.style.transition = `transform .6s cubic-bezier(.34, 1.56, .64, 1)`; d.card.style.transform = "translateY(0) scale(1)"; }
  };
  const onKey = e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); next(e.key === "ArrowRight" ? "right" : "left"); } };
  const next = dir => { if (!busy) fly(cards()[0], dir); };
  stack.addEventListener("pointerdown", onDown); stack.addEventListener("pointermove", onMove); stack.addEventListener("pointerup", onUp); stack.addEventListener("pointercancel", onUp);
  stack.addEventListener("keydown", onKey);
  restack(false);
  return { next, destroy() { ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((t, i) => stack.removeEventListener(t, [onDown, onMove, onUp, onUp][i])); stack.removeEventListener("keydown", onKey); } };
}
