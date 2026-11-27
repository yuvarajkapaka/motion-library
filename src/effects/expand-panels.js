/* Expand Panels — a row of tall image panels; the one you hover (or focus,
   or tap) widens smoothly while the others narrow, and its caption slides
   in. A compact way to show several projects at once.

   expandPanels(row, { items: ":scope > *", grow: 4.5 })                    */
import { reduced, EASE } from "../core/util.js";

export function expandPanels(row, { items = ":scope > *", grow = 4.5, active = 0, duration = 700 } = {}) {
  const panels = [...row.querySelectorAll(items)];
  row.style.display = "flex";
  const t = reduced() ? "none" : `flex-grow ${duration}ms ${EASE.arrive}`;
  panels.forEach(p => { Object.assign(p.style, { flex: "1 1 0", minWidth: "0", transition: t }); if (!p.hasAttribute("tabindex")) p.tabIndex = 0; });
  const open = i => panels.forEach((p, j) => { p.style.flexGrow = j === i ? String(grow) : "1"; p.classList.toggle("is-open", j === i); });
  const pick = e => { const i = panels.findIndex(p => p.contains(e.target)); if (i >= 0) open(i); };
  row.addEventListener("pointerover", pick); row.addEventListener("focusin", pick); row.addEventListener("click", pick);
  open(active);
  return { open, destroy() { row.removeEventListener("pointerover", pick); row.removeEventListener("focusin", pick); row.removeEventListener("click", pick); } };
}
