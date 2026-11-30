/* Like Button — a heart that celebrates: on like it squashes, springs up
   full of colour, throws a ring and a scatter of dots, and the count rolls
   up to the next number. Unliking empties it quietly and rolls back down.

   likeButton(btn, { color: "#FF3B6B", count: 128 })
   The button gets aria-pressed and fires a "like" event with { liked, count }.
   Returns { set(liked) }.                                                    */
import { reduced } from "../core/util.js";

const HEART = "M12 20.6C5.8 16.2 2.4 12.9 2.4 8.8 2.4 5.9 4.6 3.7 7.4 3.7c1.8 0 3.5 1 4.6 2.5 1.1-1.5 2.8-2.5 4.6-2.5 2.8 0 5 2.2 5 5.1 0 4.1-3.4 7.4-9.6 11.8z";
let styled = false;
function style() {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `
.lk { display: inline-flex; align-items: center; gap: .45em; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.lk-icon { position: relative; display: grid; place-items: center; width: 1.5em; height: 1.5em; }
.lk-icon svg { width: 100%; height: 100%; overflow: visible; }
.lk-outline { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; opacity: .8; transition: stroke .2s, opacity .2s; }
.lk-fill { fill: var(--lk); transform-box: fill-box; transform-origin: center; transform: scale(0); transition: transform .5s cubic-bezier(.34, 1.56, .64, 1); }
.lk[aria-pressed="true"] .lk-fill { transform: none; }
.lk[aria-pressed="true"] .lk-outline { stroke: var(--lk); opacity: 1; }
.lk-count { position: relative; display: inline-block; height: 1.25em; line-height: 1.25em; overflow: hidden; font-variant-numeric: tabular-nums; }
.lk-count span { display: block; }
.lk-fx { position: absolute; left: 50%; top: 50%; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .lk-fill, .lk-outline { transition: none; } }`;
  document.head.append(s);
}

export function likeButton(btn, { color = "#FF3B6B", count = null, liked = false, colors = ["#FFB020", "#7C5CFF", "#2BD4A4"] } = {}) {
  style();
  const still = reduced();
  if (!btn.getAttribute("aria-label")) btn.setAttribute("aria-label", "Like");
  btn.classList.add("lk"); btn.style.setProperty("--lk", color);
  btn.innerHTML = `<span class="lk-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="lk-fill" d="${HEART}"/><path class="lk-outline" d="${HEART}"/></svg></span>`
    + (count === null ? "" : `<span class="lk-count" aria-live="polite"><span>${count}</span></span>`);
  const icon = btn.querySelector(".lk-icon"), svg = icon.querySelector("svg"), box = btn.querySelector(".lk-count");
  let n = count;
  const set = on => { liked = on; btn.setAttribute("aria-pressed", String(on)); };
  set(liked);

  const roll = up => {                                                      // the old number leaves, the new one arrives
    if (!box) return;
    const old = box.lastElementChild, next = document.createElement("span"); next.textContent = n;
    if (still) { old.replaceWith(next); return; }
    next.style.cssText = "position:absolute;left:0;top:0"; box.append(next);
    const o = { duration: 420, easing: "cubic-bezier(.16, 1, .3, 1)" };
    old.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${up ? -100 : 100}%)`, opacity: 0 }], o).finished.then(() => { old.remove(); next.style.position = ""; });
    next.animate([{ transform: `translateY(${up ? 100 : -100}%)` }, { transform: "none" }], o);
  };
  const fx = (css, frames, opts) => {
    const e = document.createElement("i"); e.className = "lk-fx"; e.style.cssText = css; icon.append(e);
    e.animate(frames, opts).finished.then(() => e.remove(), () => e.remove());
  };
  const celebrate = () => {
    svg.animate([{ transform: "scale(1)" }, { transform: "scale(.7)", offset: .22 }, { transform: "scale(1.24)", offset: .58 }, { transform: "scale(1)" }], { duration: 560, easing: "ease-out" });
    fx(`width:2.5em;height:2.5em;margin:-1.25em;border-radius:50%;border:.15em solid ${color}`,
      [{ transform: "scale(.2)", opacity: .9 }, { transform: "scale(1.1)", opacity: 0 }], { duration: 500, easing: "cubic-bezier(.2, .7, .3, 1)" });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + (i % 2) * .22, d = i % 2 ? 1.1 : 1.5, s = i % 2 ? .2 : .28;
      const c = i % 2 ? colors[(i >> 1) % colors.length] : color, x = Math.cos(a) * d, y = Math.sin(a) * d;
      fx(`width:${s}em;height:${s}em;margin:${-s / 2}em;border-radius:50%;background:${c}`,
        [{ transform: "translate(0, 0) scale(.6)", opacity: 0 }, { transform: `translate(${x * .55}em, ${y * .55}em) scale(1)`, opacity: 1, offset: .2 },
         { transform: `translate(${x}em, ${y}em) scale(.8)`, opacity: 1, offset: .65 }, { transform: `translate(${x * 1.12}em, ${y * 1.12}em) scale(0)`, opacity: 0 }],
        { duration: 700, delay: 80, easing: "cubic-bezier(.2, .7, .3, 1)", fill: "backwards" });
    }
  };
  const onClick = () => {
    set(!liked);
    if (n !== null) { n += liked ? 1 : -1; roll(liked); }
    if (!still) liked ? celebrate() : svg.animate([{ transform: "scale(1)" }, { transform: "scale(.86)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
    btn.dispatchEvent(new CustomEvent("like", { bubbles: true, detail: { liked, count: n } }));
  };
  btn.addEventListener("click", onClick);
  return { set: on => { if (on !== liked) onClick(); }, destroy() { btn.removeEventListener("click", onClick); } };
}
