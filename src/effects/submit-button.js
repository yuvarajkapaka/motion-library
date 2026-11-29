/* Submit Button — one button that shows the whole life of a request: click
   it and it shrinks into a round spinner; when the work finishes it opens
   back up with a tick and a success colour (or shakes, with the error),
   then returns to normal.

   submitButton(btn, { action: () => fetch(…), success: "Sent", error: "Try again", hold: 1800 })
   action returns a promise; the button is busy (aria-busy) until it settles.   */
import { reduced, EASE } from "../core/util.js";

const TICK = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" to="0" dur=".45s" begin=".1s" fill="freeze"/></path></svg>`;
const SPIN = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="2.5"/><path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur=".8s" repeatCount="indefinite"/></path></svg>`;

export function submitButton(btn, { action = () => new Promise(r => setTimeout(r, 1400)), success = "Done", error = "Try again", hold = 1800 } = {}) {
  const still = reduced(), original = btn.innerHTML;
  let busy = false;
  btn.style.whiteSpace = "nowrap"; btn.style.overflow = "hidden";
  const morph = async (html, cls, widthTo) => {                         // swap content and glide the width between the two sizes
    const from = btn.getBoundingClientRect().width;
    btn.classList.remove("is-busy", "is-ok", "is-error"); if (cls) btn.classList.add(cls);
    btn.innerHTML = html;
    btn.style.paddingLeft = btn.style.paddingRight = cls === "is-busy" ? "0" : "";   // a circle has no room for side padding
    btn.style.width = "";
    const to = widthTo ?? btn.getBoundingClientRect().width;
    btn.style.width = to + "px";
    if (!still) await btn.animate([{ width: from + "px" }, { width: to + "px" }], { duration: 420, easing: EASE.arrive }).finished;
  };
  const click = async e => {
    e.preventDefault();
    if (busy) return; busy = true;
    btn.setAttribute("aria-busy", "true");
    const round = btn.getBoundingClientRect().height;
    await morph(SPIN, "is-busy", round);
    let ok = true;
    try { await action(); } catch { ok = false; }
    btn.setAttribute("aria-busy", "false");
    await morph(ok ? TICK + success : error, ok ? "is-ok" : "is-error");
    if (!ok && !still) btn.animate([0, -8, 8, -5, 5, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 420 });
    await new Promise(r => setTimeout(r, hold));
    await morph(original, "");
    btn.style.width = ""; busy = false;
  };
  btn.addEventListener("click", click);
  return { destroy() { btn.removeEventListener("click", click); btn.innerHTML = original; btn.style.width = ""; } };
}
