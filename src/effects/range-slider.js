/* Range Slider — a native range input with a value bubble that rides the
   thumb. The bubble grows while you drag and swings with your speed, as if
   it hangs from the thumb on a short string, then settles upright. The
   track fills up to the value. The real <input> stays, so keyboards,
   forms and screen readers work as usual.

   rangeSlider(input, { color: "#EE4B2B", format: v => v + "%" })            */
import { reduced } from "../core/util.js";

let styled = false;
function style() {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `
.rs { position: relative; display: block; padding-top: 2.8em; }
.rs input { -webkit-appearance: none; appearance: none; display: block; width: 100%; height: .4em; margin: 0; border-radius: 999px; outline: none; cursor: pointer;
  background: linear-gradient(to right, var(--rs) var(--p, 50%), rgba(127, 127, 127, .3) var(--p, 50%)); }
.rs input::-webkit-slider-thumb { -webkit-appearance: none; width: 1.4em; height: 1.4em; border-radius: 50%; background: #fff; border: .3em solid var(--rs); box-shadow: 0 2px 8px rgba(0, 0, 0, .3); transition: transform .2s; }
.rs input::-moz-range-thumb { box-sizing: border-box; width: 1.4em; height: 1.4em; border-radius: 50%; background: #fff; border: .3em solid var(--rs); box-shadow: 0 2px 8px rgba(0, 0, 0, .3); }
.rs input:active::-webkit-slider-thumb { transform: scale(1.15); }
.rs input:focus-visible { outline: 2px solid var(--rs); outline-offset: 8px; }
.rs-bubble { position: absolute; left: 0; top: 0; min-width: 2.8em; padding: .32em .6em; border-radius: .55em; background: var(--rs); color: #fff; font-weight: 800; text-align: center; white-space: nowrap; pointer-events: none; transform-origin: 50% calc(100% + .9em); font-variant-numeric: tabular-nums; }
.rs-bubble::after { content: ""; position: absolute; left: 50%; bottom: -.28em; width: .6em; height: .6em; margin-left: -.3em; background: inherit; border-radius: .12em; transform: rotate(45deg); }`;
  document.head.append(s);
}

export function rangeSlider(input, { color = "#EE4B2B", format = v => String(Math.round(v)) } = {}) {
  style();
  const still = reduced();
  const wrap = document.createElement("span"); wrap.className = "rs"; wrap.style.setProperty("--rs", color);
  input.before(wrap); wrap.append(input);
  const bubble = document.createElement("span"); bubble.className = "rs-bubble"; bubble.setAttribute("aria-hidden", "true"); wrap.append(bubble);
  let x = 0, lastX = null, ang = 0, vel = 0, scale = 1, scaleT = 1, raf = 0, prev = 0;

  const place = () => {
    const min = +input.min || 0, max = input.max === "" ? 100 : +input.max, v = +input.value, p = (v - min) / (max - min || 1);
    const thumb = parseFloat(getComputedStyle(input).fontSize) * 1.4;
    x = p * (input.clientWidth - thumb) + thumb / 2;
    input.style.setProperty("--p", `${(p * 100).toFixed(2)}%`);
    bubble.textContent = format(v);
    if (lastX !== null && !still) vel += -(x - lastX) * 9;                 // moving right swings the bubble back to the left
    lastX = x;
  };
  const draw = () => bubble.style.transform = `translateX(${(x - bubble.offsetWidth / 2).toFixed(1)}px) rotate(${ang.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
  const frame = now => {
    raf = 0;
    const dt = Math.min(.034, prev ? (now - prev) / 1000 : .016); prev = now;
    vel += (-ang * 220 - vel * 13) * dt; ang = Math.max(-32, Math.min(32, ang + vel * dt));   // a damped pendulum
    scale += (scaleT - scale) * Math.min(1, dt * 16);
    draw();
    if (Math.abs(ang) + Math.abs(vel) > .05 || Math.abs(scaleT - scale) > .002) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (still) return draw(); if (!raf) { prev = 0; raf = requestAnimationFrame(frame); } };
  const onInput = () => { place(); kick(); };
  const onDown = () => { scaleT = 1.12; kick(); };
  const onUp = () => { scaleT = 1; kick(); };
  const onResize = () => { lastX = null; place(); draw(); };
  input.addEventListener("input", onInput); input.addEventListener("pointerdown", onDown);
  addEventListener("pointerup", onUp); addEventListener("resize", onResize);
  onResize();
  return { destroy() { cancelAnimationFrame(raf); input.removeEventListener("input", onInput); input.removeEventListener("pointerdown", onDown); removeEventListener("pointerup", onUp); removeEventListener("resize", onResize); bubble.remove(); wrap.before(input); wrap.remove(); } };
}
