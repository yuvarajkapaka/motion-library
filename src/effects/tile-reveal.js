/* Tile Reveal — an image assembles itself from a grid of tiles that flip
   in one diagonal after another, then becomes the crisp picture again.
   Plays when the image scrolls into view.

   tileReveal(img, { cols: 8, rows: 5, mode: "flip" | "drop" })
   The image's box should match the image's own shape (tiles map 1:1).     */
import { inView, reduced, EASE } from "../core/util.js";

export function tileReveal(img, { cols = 8, rows = 5, mode = "flip", duration = 750, stagger = 45, trigger = "view" } = {}) {
  const host = img.parentElement;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  const grid = document.createElement("div");
  grid.setAttribute("aria-hidden", "true");
  Object.assign(grid.style, { position: "absolute", inset: "0", display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)`, perspective: "900px", pointerEvents: "none" });
  const tiles = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const t = document.createElement("div");
    Object.assign(t.style, { backgroundSize: `${cols * 100}% ${rows * 100}%`, backgroundPosition: `${cols > 1 ? c / (cols - 1) * 100 : 0}% ${rows > 1 ? r / (rows - 1) * 100 : 0}%`, opacity: "0", backfaceVisibility: "hidden" });
    grid.append(t); tiles.push({ t, d: c + r });
  }
  host.append(grid);
  const play = () => {
    if (reduced()) { img.style.opacity = "1"; return; }
    const src = `url("${img.currentSrc || img.src}")`;
    tiles.forEach(({ t }) => { t.style.backgroundImage = src; });
    img.style.opacity = "0"; grid.style.visibility = "visible";
    const from = mode === "drop" ? "translateY(-40%) scale(.9)" : "rotateY(-100deg) scale(.85)";
    const anims = tiles.map(({ t, d }) => t.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], { duration, delay: d * stagger, easing: EASE.arrive, fill: "both" }));
    Promise.all(anims.map(a => a.finished)).then(() => { img.style.opacity = "1"; grid.style.visibility = "hidden"; }).catch(() => {});
  };
  let stop = () => {};
  if (trigger === "view" && !reduced()) { img.style.opacity = "0"; stop = inView(host, play, { threshold: .3 }); }
  return { play, destroy() { stop(); grid.remove(); img.style.opacity = ""; } };
}
