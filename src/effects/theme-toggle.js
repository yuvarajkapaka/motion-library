/* Theme Toggle — a day and night switch. Flip it and the sun rolls across
   into a cratered moon, the blue sky darkens to night, the clouds sink away
   and stars blink on one by one. It is a real switch (role="switch"), so
   Space, Enter and screen readers all work.

   themeToggle(btn, { dark: false, onChange: dark => document.documentElement.classList.toggle("dark", dark) })
   Returns { set(dark) }.                                                    */
import { reduced } from "../core/util.js";

let styled = false;
function style() {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `
.tt { position: relative; width: 4.6em; height: 2.3em; padding: 0; border: 0; border-radius: 999px; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.tt-track { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; background: linear-gradient(#3E9BE6, #9FD6FF); box-shadow: inset 0 2px 6px rgba(0, 0, 0, .28); }
.tt-track::before { content: ""; position: absolute; inset: 0; background: linear-gradient(#0A0F30, #283273); opacity: 0; transition: opacity .6s ease; }
.tt-cloud { position: absolute; right: .25em; bottom: -.15em; width: 2.3em; height: 1.2em; transition: transform .6s cubic-bezier(.65, 0, .35, 1), opacity .45s;
  background: radial-gradient(circle at 22% 72%, #fff .34em, transparent .35em), radial-gradient(circle at 52% 46%, #fff .46em, transparent .47em), radial-gradient(circle at 82% 70%, #fff .36em, transparent .37em); }
.tt-cloud + .tt-cloud { right: 1.15em; bottom: -.5em; opacity: .75; transform: scale(.8); }
.tt-star { position: absolute; width: .16em; height: .16em; border-radius: 50%; background: #fff; box-shadow: 0 0 .25em #fff; transform: scale(0); transition: transform .45s cubic-bezier(.34, 1.56, .64, 1); }
.tt-knob { position: absolute; top: .3em; left: .3em; width: 1.7em; height: 1.7em; overflow: hidden; border-radius: 50%; background: #FFC93C;
  box-shadow: 0 0 0 .22em rgba(255, 220, 120, .28), 0 0 1em rgba(255, 201, 60, .7), inset -.14em -.16em .25em rgba(190, 110, 0, .35);
  transition: transform .7s cubic-bezier(.34, 1.3, .64, 1), background .5s, box-shadow .5s; }
.tt-crater { position: absolute; border-radius: 50%; background: #BDB9CF; box-shadow: inset .05em .05em .08em rgba(0, 0, 0, .2); opacity: 0; transition: opacity .4s .15s; }
.tt[aria-checked="true"] .tt-track::before { opacity: 1; }
.tt[aria-checked="true"] .tt-cloud { transform: translateY(1.8em); opacity: 0; }
.tt[aria-checked="true"] .tt-star { transform: none; }
.tt[aria-checked="true"] .tt-knob { transform: translateX(2.3em) rotate(200deg); background: #E9E7F2;
  box-shadow: 0 0 0 .22em rgba(233, 231, 242, .1), 0 0 .9em rgba(233, 231, 242, .4), inset -.14em -.16em .25em rgba(60, 50, 100, .35); }
.tt[aria-checked="true"] .tt-crater { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .tt *, .tt *::before { transition: none !important; } }`;
  document.head.append(s);
}

export function themeToggle(btn, { dark = false, onChange } = {}) {
  style();
  btn.classList.add("tt"); btn.setAttribute("role", "switch");
  if (!btn.getAttribute("aria-label")) btn.setAttribute("aria-label", "Dark mode");
  const stars = [[.9, .45], [1.6, .9], [2.1, .35], [.55, 1.35], [1.3, 1.55], [2.6, 1.1], [3.1, .55]];
  btn.innerHTML = `<span class="tt-track" aria-hidden="true">
    ${stars.map(([x, y], i) => `<i class="tt-star" style="left:${x}em;top:${y}em;transition-delay:${(.15 + i * .06).toFixed(2)}s"></i>`).join("")}
    <i class="tt-cloud"></i><i class="tt-cloud"></i>
    <span class="tt-knob"><i class="tt-crater" style="left:.3em;top:.35em;width:.45em;height:.45em"></i><i class="tt-crater" style="left:.95em;top:.85em;width:.35em;height:.35em"></i><i class="tt-crater" style="left:.45em;top:1.1em;width:.22em;height:.22em"></i></span></span>`;
  const set = on => { dark = on; btn.setAttribute("aria-checked", String(on)); };
  set(dark);
  const onClick = () => { set(!dark); onChange?.(dark); };
  btn.addEventListener("click", onClick);
  return { set: on => { if (on !== dark) { set(on); onChange?.(dark); } }, destroy() { btn.removeEventListener("click", onClick); } };
}
