/* Back to Top — a round button whose ring fills as you read down the page.
   It appears once you have scrolled past `show` pixels, and a click glides
   back to the top. Put an arrow or label inside the button yourself.

   backToTop(button, { show: 400, color: "#EE4B2B", track: "rgba(255,255,255,.15)", width: 2 })
   The button gets .is-shown when it should be visible; fade it in with CSS.   */
import { reduced } from "../core/util.js";

export function backToTop(button, { show = 400, color = "#EE4B2B", track = "rgba(255,255,255,.15)", width = 2 } = {}) {
  if (getComputedStyle(button).position === "static") button.style.position = "relative";
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 50 50"); svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);pointer-events:none;overflow:visible";
  const circle = (stroke, fill) => { const c = document.createElementNS(NS, "circle"); Object.entries({ cx: 25, cy: 25, r: 24, fill: "none", stroke, "stroke-width": width, pathLength: 1 }).forEach(([k, v]) => c.setAttribute(k, v)); if (fill) c.style.cssText = "stroke-dasharray:1;stroke-dashoffset:1;stroke-linecap:round"; svg.append(c); return c; };
  circle(track); const bar = circle(color, true);
  button.prepend(svg);
  if (!button.getAttribute("aria-label") && !button.textContent.trim()) button.setAttribute("aria-label", "Back to top");

  let raf = 0;
  const update = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    bar.style.strokeDashoffset = 1 - p;
    button.classList.toggle("is-shown", scrollY > show);
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  const onClick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }); };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
  button.addEventListener("click", onClick);
  update();
  return { update, destroy() { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); button.removeEventListener("click", onClick); svg.remove(); } };
}
