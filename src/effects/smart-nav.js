/* Smart Nav — a header that gets out of the way: it slides up out of sight
   as you scroll down to read, and slides straight back the moment you
   scroll up. At the very top it is see-through; once you scroll it picks up
   a frosted background. It never hides while something inside it has focus.

   smartNav(header, { scroller: window, offset: 80, threshold: 6 })
   header gets .is-hidden and .is-scrolled; style them, or use the defaults.   */
import { reduced, EASE } from "../core/util.js";

export function smartNav(nav, { scroller = window, offset = 80, threshold = 6 } = {}) {
  const pos = () => (scroller === window ? scrollY : scroller.scrollTop);
  if (!reduced()) nav.style.transition = `transform .45s ${EASE.arrive}, background-color .3s, box-shadow .3s`;
  let last = pos(), raf = 0, hidden = false;
  const update = () => {
    raf = 0;
    const y = pos(), dy = y - last;
    nav.classList.toggle("is-scrolled", y > 4);
    if (Math.abs(dy) < threshold) return;                                  // ignore jitter and tiny trackpad drifts
    const hide = dy > 0 && y > offset && !nav.contains(document.activeElement);
    if (hide !== hidden) { hidden = hide; nav.classList.toggle("is-hidden", hide); nav.style.transform = hide ? "translateY(-105%)" : ""; }
    last = y;
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(update); };
  const show = () => { hidden = false; nav.classList.remove("is-hidden"); nav.style.transform = ""; };
  scroller.addEventListener("scroll", on, { passive: true }); nav.addEventListener("focusin", show);
  update();
  return { show, destroy() { cancelAnimationFrame(raf); scroller.removeEventListener("scroll", on); nav.removeEventListener("focusin", show); nav.style.transform = ""; } };
}
