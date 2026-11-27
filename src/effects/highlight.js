/* Highlight — a marker stroke sweeps behind chosen words as they scroll
   into view, like someone highlighting the important part.

   <p>We build <mark>software that works</mark>.</p>
   highlight(document.querySelectorAll("mark"), { color: "#EE4B2B", thickness: .42 })
   thickness = share of the line height the stroke covers (from the bottom). */
import { inView, reduced } from "../core/util.js";

export function highlight(targets, { color = "#EE4B2B", thickness = .42, duration = 900, delay = 150 } = {}) {
  const els = targets instanceof Element ? [targets] : [...targets];
  const band = `linear-gradient(transparent ${(1 - thickness) * 100}%, ${color} ${(1 - thickness) * 100}%, ${color} 92%, transparent 92%)`;
  els.forEach((el, i) => {
    Object.assign(el.style, {
      backgroundColor: "transparent", color: "inherit", backgroundImage: band, backgroundRepeat: "no-repeat", backgroundPosition: "0 0",
      backgroundSize: reduced() ? "100% 100%" : "0% 100%", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", padding: "0 .06em",
      transition: `background-size ${duration}ms cubic-bezier(.65,0,.35,1) ${delay + i * 120}ms`,
    });
    inView(el, () => { el.style.backgroundSize = "100% 100%"; }, { threshold: 1 });
  });
  return { destroy() {} };
}
