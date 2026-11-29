/* Hold Button — for actions you shouldn't do by accident (delete, publish,
   pay). Press and hold: a fill sweeps across while the button sinks a
   little. Let go early and the fill drains back; hold to the end and it
   confirms. Space or Enter held down works the same.

   holdButton(btn, { duration: 1400, onConfirm: () => {…}, resetAfter: 2000 })
   The button gets .is-holding while pressed and .is-done once confirmed, and
   fires a "holdconfirm" event.                                               */
import { reduced } from "../core/util.js";

export function holdButton(btn, { duration = 1400, onConfirm, resetAfter = 0, color = "rgba(255,255,255,.28)", doneLabel = "" } = {}) {
  if (getComputedStyle(btn).position === "static") btn.style.position = "relative";
  btn.style.overflow = "hidden"; btn.style.touchAction = "none"; btn.style.userSelect = "none";
  const fill = document.createElement("span");
  fill.setAttribute("aria-hidden", "true");
  fill.style.cssText = `position:absolute;inset:0;background:${color};transform-origin:left;transform:scaleX(0);pointer-events:none;border-radius:inherit`;
  btn.prepend(fill);
  const label = btn.getAttribute("aria-label") || btn.textContent.trim();
  if (!btn.getAttribute("aria-description")) btn.setAttribute("aria-description", "Press and hold to confirm");
  const original = btn.innerHTML;
  const time = reduced() ? Math.min(duration, 600) : duration;
  let anim = null, done = false;

  const press = () => {
    if (done) return;
    btn.classList.add("is-holding");
    if (!anim) { anim = fill.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: time, easing: "linear", fill: "both" }); anim.finished.then(finish, () => {}); }
    anim.playbackRate = 1; anim.play();
    btn.animate([{ transform: "scale(1)" }, { transform: "scale(.97)" }], { duration: 160, fill: "forwards", easing: "ease-out" });
  };
  const release = () => {
    if (done || !anim) return;
    btn.classList.remove("is-holding");
    anim.playbackRate = -3;                                                 // drain back three times faster than it filled
    btn.animate([{ transform: "scale(.97)" }, { transform: "scale(1)" }], { duration: 350, fill: "forwards", easing: "cubic-bezier(.34,1.56,.64,1)" });
  };
  function finish() {
    if (anim.playbackRate < 0) { anim.cancel(); anim = null; return; }   // drained to zero, not confirmed
    done = true; btn.classList.remove("is-holding"); btn.classList.add("is-done");
    btn.animate([{ transform: "scale(.97)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.34,1.56,.64,1)", fill: "forwards" });
    if (doneLabel) { btn.innerHTML = doneLabel; btn.prepend(fill); }
    btn.dispatchEvent(new CustomEvent("holdconfirm", { bubbles: true })); onConfirm?.();
    if (resetAfter) setTimeout(reset, resetAfter);
  }
  function reset() {
    done = false; anim?.cancel(); anim = null; btn.classList.remove("is-done");
    btn.innerHTML = original; btn.querySelector("span[aria-hidden]")?.remove(); btn.prepend(fill); fill.style.transform = "scaleX(0)";
  }
  const down = e => { if (e.button > 0) return; btn.setPointerCapture(e.pointerId); press(); };
  const keyDown = e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(); } };
  const keyUp = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); release(); } };
  const click = e => e.preventDefault();                                   // a plain click must never confirm
  btn.addEventListener("pointerdown", down); btn.addEventListener("pointerup", release); btn.addEventListener("pointercancel", release);
  btn.addEventListener("keydown", keyDown); btn.addEventListener("keyup", keyUp); btn.addEventListener("blur", release); btn.addEventListener("click", click);
  btn.addEventListener("contextmenu", click);
  return { reset, get label() { return label; }, destroy() { anim?.cancel(); fill.remove();
    btn.removeEventListener("pointerdown", down); btn.removeEventListener("pointerup", release); btn.removeEventListener("pointercancel", release);
    btn.removeEventListener("keydown", keyDown); btn.removeEventListener("keyup", keyUp); btn.removeEventListener("blur", release); btn.removeEventListener("click", click); btn.removeEventListener("contextmenu", click); } };
}
