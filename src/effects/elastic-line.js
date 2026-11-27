/* Elastic Line — a line like a guitar string. Move the cursor across it and
   it catches and bends with you; let go and it twangs back and wobbles to
   rest. Lovely as a section divider.

   elasticLine(el, { height: 80, width: 1.5, color: "currentColor" })       */
import { reduced } from "../core/util.js";

export function elasticLine(el, { height = 80, width = 1.5, color = "currentColor", spring = .14, damping = .94 } = {}) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true"); svg.setAttribute("preserveAspectRatio", "none");
  svg.style.cssText = `display:block;width:100%;height:${height}px;overflow:visible`;
  const path = document.createElementNS(NS, "path");
  path.setAttribute("fill", "none"); path.setAttribute("stroke", color); path.setAttribute("stroke-width", width); path.setAttribute("stroke-linecap", "round");
  svg.append(path); el.append(svg);
  let W = 1, mid = height / 2, off = 0, target = 0, vel = 0, cx = 0, held = false, raf = 0;
  const draw = () => path.setAttribute("d", `M0,${mid} Q${cx.toFixed(1)},${(mid + off * 2).toFixed(2)} ${W},${mid}`);
  const resize = () => { W = el.clientWidth || 1; svg.setAttribute("viewBox", `0 0 ${W} ${height}`); if (!held) cx = W / 2; draw(); };
  const tick = () => {
    if (held) { off += (target - off) * .35; vel = 0; }
    else { vel = (vel - off * spring) * damping; off += vel; }
    draw();
    raf = held || Math.abs(off) > .05 || Math.abs(vel) > .05 ? requestAnimationFrame(tick) : 0;
    if (!raf) { off = 0; draw(); }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const onMove = e => {
    const b = svg.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (y < 0 || y > height) { if (held) { held = false; kick(); } return; }
    held = true; cx = x; target = Math.max(-mid, Math.min(mid, y - mid)); kick();
  };
  const onLeave = () => { held = false; kick(); };
  if (!reduced()) { el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave); }
  const ro = new ResizeObserver(resize); ro.observe(el);
  resize();
  return { destroy() { cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); svg.remove(); } };
}
