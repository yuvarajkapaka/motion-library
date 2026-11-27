/* Horizontal Scroll — a section pins in place while your vertical scroll
   moves its row of panels sideways, then releases. Pure CSS sticky plus a
   tiny scroll listener; no library needed.

   <section class="hs"><div class="hs-track"><article>…</article><article>…</article></div></section>
   horizontalScroll(section, { track: ".hs-track" })
   On narrow screens (below `minWidth`) it falls back to a normal vertical stack.   */
import { reduced } from "../core/util.js";

export function horizontalScroll(section, { track = ":scope > *", minWidth = 760, onProgress } = {}) {
  const row = section.querySelector(track);
  const sticky = document.createElement("div");
  sticky.style.cssText = "position:sticky;top:0;height:100vh;width:100%;overflow:hidden;display:flex;align-items:center";
  section.style.minWidth = "0"; section.style.width = "100%"; section.style.maxWidth = "100%"; section.style.contain = "inline-size";   // size from the container, never from the wide row
  section.insertBefore(sticky, row); sticky.append(row);
  row.style.display = "flex"; row.style.willChange = "transform"; row.style.width = "max-content";
  let raf = 0, active = false;
  const layout = () => {
    active = innerWidth >= minWidth && !reduced();
    if (!active) { section.style.height = ""; sticky.style.position = "static"; sticky.style.height = "auto"; row.style.transform = ""; row.style.flexDirection = "column"; row.style.width = "auto"; return; }
    sticky.style.position = "sticky"; sticky.style.height = "100vh"; row.style.flexDirection = "row"; row.style.width = "max-content";
    const dist = row.scrollWidth - sticky.clientWidth;
    section.style.height = `${innerHeight + Math.max(0, dist)}px`;   // vertical room equal to the sideways distance
    update();
  };
  const update = () => {
    raf = 0; if (!active) return;
    const r = section.getBoundingClientRect(), dist = row.scrollWidth - sticky.clientWidth;
    const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
    row.style.transform = `translate3d(${-p * dist}px,0,0)`;
    onProgress?.(p);
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener("scroll", on, { passive: true }); addEventListener("resize", layout);
  layout();
  return { destroy() { removeEventListener("scroll", on); removeEventListener("resize", layout); } };
}
