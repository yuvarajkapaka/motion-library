/* Morph Pill — one dark pill that changes shape to fit what it shows: a
   small status dot, a call bar, a timer, a music player. It springs to each
   new size with a little overshoot while the old content blurs out and the
   new one blurs in, like a phone's live status area.

   const pill = morphPill(el, { states: { idle: "…html…", call: "…html…" }, start: "idle" })
   pill.set("call")                                                          */
import { reduced } from "../core/util.js";

export function morphPill(el, { states = {}, start = Object.keys(states)[0], stiffness = 260, damping = 22, maxRadius = 32 } = {}) {
  const still = reduced();
  el.style.overflow = "hidden"; el.style.position = el.style.position || "relative"; el.style.willChange = "width, height";
  const measure = document.createElement("div");                         // renders content off-screen to read its natural size
  measure.style.cssText = "position:absolute;visibility:hidden;left:-9999px;top:0;width:max-content";
  let cur = null, w = 0, h = 0, vw = 0, vh = 0, tw = 0, th = 0, raf = 0, prev = 0;

  const size = html => {
    measure.className = el.className; measure.innerHTML = `<div class="pill-content">${html}</div>`;
    document.body.append(measure); const r = measure.getBoundingClientRect(); measure.remove();
    return [Math.ceil(r.width), Math.ceil(r.height)];
  };
  const paint = () => { el.style.width = w.toFixed(2) + "px"; el.style.height = h.toFixed(2) + "px"; el.style.borderRadius = Math.min(h / 2, maxRadius) + "px"; };
  const frame = now => {                                                  // a damped spring on width and height
    const dt = Math.min(.032, prev ? (now - prev) / 1000 : .016); prev = now;
    vw += ((tw - w) * stiffness - vw * damping) * dt; w += vw * dt;
    vh += ((th - h) * stiffness - vh * damping) * dt; h += vh * dt;
    paint();
    if (Math.abs(tw - w) + Math.abs(th - h) + Math.abs(vw) + Math.abs(vh) < .3) { w = tw; h = th; paint(); raf = 0; prev = 0; return; }
    raf = requestAnimationFrame(frame);
  };
  function set(name) {
    if (!(name in states) || name === cur) return;
    cur = name; el.dataset.state = name;
    [tw, th] = size(states[name]);
    const old = el.querySelector(".pill-content");
    const next = document.createElement("div"); next.className = "pill-content"; next.innerHTML = states[name];
    next.style.cssText = "position:absolute;left:50%;top:50%;translate:-50% -50%;width:max-content";
    if (still || !w) { old?.remove(); el.append(next); w = tw; h = th; paint(); return; }
    if (old) { old.style.pointerEvents = "none"; old.animate([{ opacity: 1, filter: "blur(0)", transform: "scale(1)" }, { opacity: 0, filter: "blur(6px)", transform: "scale(.9)" }], { duration: 180, fill: "forwards" }).finished.then(() => old.remove()); }
    el.append(next);
    next.animate([{ opacity: 0, filter: "blur(8px)", transform: "scale(.9)" }, { opacity: 1, filter: "blur(0)", transform: "scale(1)" }], { duration: 320, delay: 90, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
    if (!raf) raf = requestAnimationFrame(frame);
  }
  set(start);
  return { set, get state() { return cur; }, destroy() { cancelAnimationFrame(raf); } };
}
