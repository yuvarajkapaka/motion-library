/* Stack Cards — as you scroll, each card sticks near the top and the next
   one slides over it; cards underneath shrink and darken slightly, so they
   read as a physical stack.

   <div class="stack"><article>…</article><article>…</article>…</div>
   stackCards(stackEl, { top: 80, gap: 14, shrink: .05 })                    */
import { reduced, onScrollFrame } from "../core/util.js";

export function stackCards(el, { top = 80, gap = 14, shrink = .05, dim = .35 } = {}) {
  const cards = [...el.children];
  cards.forEach((c, i) => {
    c.style.position = "sticky";
    c.style.top = `${top + i * gap}px`;
    c.style.transformOrigin = "center top";
    c.style.willChange = "transform, filter";
  });
  if (reduced()) return { destroy() {} };
  const update = () => {
    // Read every box first, then write: interleaving the two forces a layout per card.
    const boxes = cards.map(c => c.getBoundingClientRect());
    cards.forEach((c, i) => {
      const next = cards[i + 1];
      if (!next) return;
      // how far the next card has travelled over this one: 0 .. 1
      const a = boxes[i], b = boxes[i + 1];
      const p = Math.max(0, Math.min(1, 1 - (b.top - a.top - gap) / a.height));
      const depth = cards.length - 1 - i;
      c.style.transform = `scale(${1 - p * shrink * Math.min(depth, 3)})`;
      c.style.filter = `brightness(${1 - p * dim})`;
    });
  };
  const stop = onScrollFrame(el, update);
  return { destroy: stop };
}
