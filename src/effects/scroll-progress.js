/* Scroll Progress — a thin bar along the top edge that fills as you read
   down the page (or through one element).

   scrollProgress({ color: "#EE4B2B", height: 3 })
   scrollProgress({ target: articleEl })   // progress through just that element   */
export function scrollProgress({ color = "#EE4B2B", height = 3, target = null, zIndex = 1000 } = {}) {
  const bar = document.createElement("div");
  bar.setAttribute("role", "progressbar"); bar.setAttribute("aria-label", "Reading progress");
  bar.setAttribute("aria-valuemin", "0"); bar.setAttribute("aria-valuemax", "100");
  bar.style.cssText = `position:fixed;left:0;top:0;width:100%;height:${height}px;background:${color};transform-origin:left;transform:scaleX(0);z-index:${zIndex};pointer-events:none`;
  document.body.append(bar);
  let raf = 0;
  const update = () => {
    raf = 0;
    let p;
    if (target) { const r = target.getBoundingClientRect(); p = (innerHeight - r.top) / (r.height + innerHeight); }
    else p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    p = Math.max(0, Math.min(1, p));
    bar.style.transform = `scaleX(${p})`; bar.setAttribute("aria-valuenow", Math.round(p * 100));
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener("scroll", on, { passive: true }); addEventListener("resize", on); update();
  return { destroy() { removeEventListener("scroll", on); removeEventListener("resize", on); bar.remove(); } };
}
