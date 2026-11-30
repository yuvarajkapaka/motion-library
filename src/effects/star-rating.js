/* Star Rating — hover and the stars light up to the one under the cursor
   in a quick ripple, with a word for each score; click and the chosen star
   pops and throws a few sparks. It is one slider for keyboards and screen
   readers: arrow keys, Home and End.

   starRating(el, { stars: 5, value: 0, color: "#FFC233", labels: ["Awful", "Meh", "Okay", "Good", "Loved it"], onChange })
   Returns { set(value) }.                                                   */
import { reduced } from "../core/util.js";

const STAR = "M12 2.4l2.95 6.1 6.65.85-4.9 4.6 1.25 6.6L12 17.35l-5.95 3.2 1.25-6.6-4.9-4.6 6.65-.85z";
let styled = false;
function style() {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `
.sr { display: inline-flex; align-items: center; gap: .9em; border-radius: .5em; outline-offset: 6px; }
.sr-stars { display: inline-flex; gap: .2em; }
.sr-star { position: relative; width: 1.9em; height: 1.9em; cursor: pointer; transition: transform .35s cubic-bezier(.34, 1.56, .64, 1); }
.sr-star:hover { transform: scale(1.18) rotate(-8deg); }
.sr-star svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.sr-bg { fill: currentColor; opacity: .16; }
.sr-fg { fill: var(--sr); transform-box: fill-box; transform-origin: center; transform: scale(0); transition: transform .42s cubic-bezier(.34, 1.56, .64, 1); }
.sr-star.on .sr-fg { transform: none; }
.sr-label { min-width: 5em; font-weight: 700; transition: opacity .2s; }
.sr-spark { position: absolute; left: 50%; top: 50%; width: .24em; height: .24em; margin: -.12em; border-radius: 50%; background: var(--sr); pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .sr-star, .sr-fg { transition: none; } }`;
  document.head.append(s);
}

export function starRating(el, { stars = 5, value = 0, color = "#FFC233", labels = [], onChange } = {}) {
  style();
  const still = reduced();
  el.classList.add("sr"); el.style.setProperty("--sr", color);
  el.setAttribute("role", "slider"); el.tabIndex = 0;
  el.setAttribute("aria-valuemin", "0"); el.setAttribute("aria-valuemax", String(stars));
  if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", "Rating");
  el.innerHTML = `<span class="sr-stars" aria-hidden="true">${Array.from({ length: stars }, () => `<span class="sr-star"><svg viewBox="0 0 24 24"><path class="sr-bg" d="${STAR}"/><path class="sr-fg" d="${STAR}"/></svg></span>`).join("")}</span>`
    + (labels.length ? `<span class="sr-label" aria-hidden="true"></span>` : "");
  const list = [...el.querySelectorAll(".sr-star")], label = el.querySelector(".sr-label");
  let hover = 0, last = -1;

  const render = () => {
    const shown = hover || value;
    if (shown === last) return;
    const up = shown > last; last = shown;
    list.forEach((s, i) => {                                               // ripple outward from the change
      s.querySelector(".sr-fg").style.transitionDelay = still ? "0s" : `${(up ? i : stars - 1 - i) * 35}ms`;
      s.classList.toggle("on", i < shown);
    });
    if (label) label.textContent = labels[shown - 1] || "";
  };
  const commit = v => {
    value = Math.max(0, Math.min(stars, v));
    el.setAttribute("aria-valuenow", String(value));
    el.setAttribute("aria-valuetext", labels[value - 1] ? `${value} of ${stars}, ${labels[value - 1]}` : `${value} of ${stars}`);
    render(); onChange?.(value);
  };
  const pop = s => {
    if (still) return;
    s.querySelector("svg").animate([{ transform: "none" }, { transform: "scale(1.45) rotate(18deg)", offset: .35 }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.34, 1.56, .64, 1)" });
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 - Math.PI / 2, d = 1.25 + Math.random() * .35, p = document.createElement("i");
      p.className = "sr-spark"; s.append(p);
      p.animate([{ transform: "translate(0, 0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}em, ${Math.sin(a) * d}em) scale(0)`, opacity: 0 }],
        { duration: 600, easing: "cubic-bezier(.2, .7, .3, 1)" }).finished.then(() => p.remove());
    }
  };
  const stars$ = el.querySelector(".sr-stars");
  const onOver = e => { const i = list.indexOf(e.target.closest(".sr-star")); if (i >= 0) { hover = i + 1; render(); } };
  const onLeave = () => { hover = 0; render(); };
  const onClick = e => { const i = list.indexOf(e.target.closest(".sr-star")); if (i < 0) return; hover = 0; commit(i + 1); pop(list[i]); };
  const onKey = e => {
    const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (k) { e.preventDefault(); commit(value + k); if (k > 0 && value) pop(list[value - 1]); }
    else if (e.key === "Home") { e.preventDefault(); commit(0); }
    else if (e.key === "End") { e.preventDefault(); commit(stars); pop(list[stars - 1]); }
  };
  stars$.addEventListener("pointerover", onOver); stars$.addEventListener("pointerleave", onLeave);
  stars$.addEventListener("click", onClick); el.addEventListener("keydown", onKey);
  el.setAttribute("aria-valuenow", String(value)); render();
  return { set: v => commit(v), destroy() { stars$.removeEventListener("pointerover", onOver); stars$.removeEventListener("pointerleave", onLeave); stars$.removeEventListener("click", onClick); el.removeEventListener("keydown", onKey); } };
}
