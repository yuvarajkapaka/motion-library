/* Preloader — covers the page while it loads, then lifts away. Seven styles:
     "counter": a big 0→100 counter and a progress line; the cover lifts off like a curtain
     "split":   your name or logo in the centre; the cover splits into two panels that part
     "stroke":  an SVG mark draws itself, then the cover fades and shrinks away
     "bars":    the cover is a row of columns; the label rises, then the columns lift away one by one
     "fill":    your label in outline fills with the accent from the bottom up, then the cover slides up
     "ring":    a ring draws itself around the percentage, then the cover closes into the centre
     "liquid":  the screen fills with accent-coloured water, its wavy surface rising with the load
   It follows the real page load (fonts + images) but never shows for more than
   `maxWait` ms, and only once per browser session by default.

   preloader({ style: "counter", label: "Yuvaraj Kapaka", color: "#0E0E0E", accent: "#EE4B2B" })
   preloader({ style: "stroke", svgPath: "M10 80 L50 10 L90 80 Z" })        */
import { reduced, EASE } from "../core/util.js";

export function preloader({ style = "counter", label = "", color = "#0E0E0E", ink = "#FFFFFF", accent = "#EE4B2B", minTime = 1200, maxWait = 4000, once = true, svgPath = "M12 88 L50 12 L88 88 M28 60 H72", onDone } = {}) {
  if (once) { try { if (sessionStorage.getItem("mx-preloaded")) { onDone?.(); return { done: Promise.resolve() }; } sessionStorage.setItem("mx-preloaded", "1"); } catch {} }
  if (reduced()) { onDone?.(); return { done: Promise.resolve() }; }

  const root = document.createElement("div");
  root.setAttribute("aria-hidden", "true");
  root.style.cssText = `position:fixed;inset:0;z-index:2147483600;display:grid;color:${ink};font-family:system-ui,sans-serif;pointer-events:all`;
  let progressTo = () => {}, finish;

  if (style === "split") {
    root.innerHTML = `<div data-a style="position:absolute;inset:0 0 50% 0;background:${color}"></div><div data-b style="position:absolute;inset:50% 0 0 0;background:${color}"></div>
      <div data-l style="position:relative;place-self:center;font:800 clamp(28px,5vw,64px)/1 system-ui;letter-spacing:-.02em;overflow:hidden"><span style="display:inline-block">${label || "Loading"}</span></div>
      <i data-bar style="position:absolute;left:0;top:50%;height:2px;width:100%;background:${accent};transform:scaleX(0);transform-origin:left"></i>`;
    const bar = root.querySelector("[data-bar]");
    root.querySelector("[data-l] span").animate([{ transform: "translateY(110%)" }, { transform: "none" }], { duration: 900, easing: EASE.arrive });
    progressTo = p => { bar.style.transform = `scaleX(${p})`; };
    finish = async () => {
      bar.style.opacity = 0;
      root.querySelector("[data-l]").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" });
      const o = { duration: 1000, easing: EASE.wipe, fill: "forwards" };
      root.querySelector("[data-a]").animate([{ transform: "none" }, { transform: "translateY(-100%)" }], o);
      await root.querySelector("[data-b]").animate([{ transform: "none" }, { transform: "translateY(100%)" }], o).finished;
    };
  } else if (style === "stroke") {
    root.style.background = color;
    root.innerHTML = `<svg viewBox="0 0 100 100" style="place-self:center;width:min(28vw,180px);overflow:visible"><path d="${svgPath}" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/></svg>`;
    const path = root.querySelector("path");
    progressTo = p => { path.style.strokeDashoffset = 1 - p; };
    path.style.transition = "stroke-dashoffset .5s cubic-bezier(.16,1,.3,1)";
    finish = async () => { await root.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.06)" }], { duration: 700, easing: EASE.wipe, fill: "forwards" }).finished; };
  } else if (style === "bars") {
    const N = 7;
    root.innerHTML = `<div data-cols style="position:absolute;inset:0;display:flex">${Array.from({ length: N }, () => `<i style="flex:1;margin-right:-1px;background:${color}"></i>`).join("")}</div>
      <div data-l style="position:relative;place-self:center;display:grid;justify-items:center;gap:16px"><span style="font:800 clamp(28px,5vw,64px)/1 system-ui;letter-spacing:-.02em;overflow:hidden"><span style="display:inline-block">${label || "Loading"}</span></span>
      <span style="width:min(220px,50vw);height:2px;background:rgba(255,255,255,.15)"><i data-bar style="display:block;height:100%;background:${accent};transform:scaleX(0);transform-origin:left"></i></span></div>`;
    const bar = root.querySelector("[data-bar]");
    root.querySelector("[data-l] span span").animate([{ transform: "translateY(110%)" }, { transform: "none" }], { duration: 900, easing: EASE.arrive });
    progressTo = p => { bar.style.transform = `scaleX(${p})`; };
    finish = async () => {
      root.querySelector("[data-l]").animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-12px)" }], { duration: 300, fill: "forwards" });
      const cols = [...root.querySelectorAll("[data-cols] i")];
      await Promise.all(cols.map((c, i) => c.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 800, delay: 120 + i * 60, easing: EASE.wipe, fill: "forwards" }).finished));
    };
  } else if (style === "fill") {
    root.style.background = color;
    const word = label || "Loading";
    root.innerHTML = `<div style="position:relative;place-self:center;font:900 clamp(48px,11vw,170px)/1 system-ui;letter-spacing:-.03em;white-space:nowrap">
      <span style="color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.35)">${word}</span>
      <span data-f style="position:absolute;inset:0;color:${accent};clip-path:inset(100% 0 0 0)">${word}</span></div>`;
    const f = root.querySelector("[data-f]");
    progressTo = p => { f.style.clipPath = `inset(${(1 - p) * 100}% 0 0 0)`; };
    finish = async () => { await root.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 1000, delay: 150, easing: EASE.wipe, fill: "forwards" }).finished; };
  } else if (style === "ring") {
    root.style.background = color;
    root.innerHTML = `<div style="position:relative;place-self:center;display:grid;place-items:center;width:min(42vw,220px);aspect-ratio:1">
      <svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2"/>
      <circle data-r cx="50" cy="50" r="46" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/></svg>
      <span data-n style="font:800 clamp(30px,6vw,48px)/1 system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.02em">0</span>
      ${label ? `<span style="position:absolute;top:calc(100% + 18px);font:500 13px system-ui;opacity:.7;white-space:nowrap">${label}</span>` : ""}</div>`;
    const ring = root.querySelector("[data-r]"), n = root.querySelector("[data-n]");
    progressTo = p => { ring.style.strokeDashoffset = 1 - p; n.textContent = Math.round(p * 100); };
    finish = async () => {                                                  // the ring drops away, then the cover closes into the centre
      root.firstElementChild.animate([{ transform: "none", opacity: 1 }, { transform: "scale(.7)", opacity: 0 }], { duration: 450, easing: EASE.wipe, fill: "forwards" });
      const R = Math.hypot(innerWidth, innerHeight) / 2 + 20;
      await root.animate([{ clipPath: `circle(${R}px at 50% 50%)` }, { clipPath: "circle(0px at 50% 50%)" }], { duration: 900, delay: 180, easing: EASE.wipe, fill: "forwards" }).finished;
    };
  } else if (style === "liquid") {
    root.style.background = color;
    root.innerHTML = `<style>@keyframes mx-liq { to { transform: translateX(-50%); } }</style>
      <div data-liq style="position:absolute;left:0;right:0;bottom:0;height:calc(100% + 40px);display:flex;flex-direction:column;transform:translateY(100%)">
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none" style="display:block;flex:none;width:200%;height:40px;animation:mx-liq 2.4s linear infinite"><path d="M0 20Q150 0 300 20T600 20T900 20T1200 20V40H0Z" fill="${accent}"/></svg>
      <div style="flex:1;margin-top:-1px;background:${accent}"></div></div>
      <div style="position:relative;place-self:center;font:900 clamp(44px,10vw,150px)/1 system-ui;letter-spacing:-.03em;white-space:nowrap">${label || "Loading"}</div>`;
    const liq = root.querySelector("[data-liq]");
    progressTo = p => { liq.style.transform = `translateY(${((1 - p) * 100).toFixed(2)}%)`; };   // the water level is the progress
    finish = async () => { await root.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 950, delay: 200, easing: EASE.wipe, fill: "forwards" }).finished; };
  } else {
    root.style.background = color; root.style.alignContent = "end"; root.style.padding = "clamp(16px,3vw,44px)";
    root.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:end"><span style="font:500 13px system-ui;opacity:.7">${label}</span>
      <span data-n style="font:900 clamp(80px,14vw,220px)/.8 system-ui;font-variant-numeric:tabular-nums;letter-spacing:-.04em">0</span></div>
      <div style="height:2px;margin-top:18px;background:rgba(255,255,255,.15)"><i data-bar style="display:block;height:100%;background:${accent};transform:scaleX(0);transform-origin:left"></i></div>`;
    const n = root.querySelector("[data-n]"), bar = root.querySelector("[data-bar]");
    progressTo = p => { n.textContent = Math.round(p * 100); bar.style.transform = `scaleX(${p})`; };
    finish = async () => { await root.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }], { duration: 1000, easing: EASE.wipe, fill: "forwards" }).finished; };
  }
  document.body.append(root);
  document.documentElement.style.overflow = "hidden";

  // Progress follows real loading (fonts and images) but is smoothed so it never jumps.
  const imgs = [...document.images].filter(i => !i.complete);
  let loaded = 0; const total = imgs.length + 1;
  imgs.forEach(i => { const f = () => loaded++; i.addEventListener("load", f, { once: true }); i.addEventListener("error", f, { once: true }); });
  document.fonts?.ready.then(() => loaded++);
  const t0 = performance.now();
  let shown = 0, raf = 0;
  const done = new Promise(resolve => {
    const tick = now => {
      const real = loaded / total, timeP = Math.min(1, (now - t0) / minTime);
      const target = now - t0 > maxWait ? 1 : Math.min(real, timeP);
      shown += (target - shown) * .08; if (target === 1 && 1 - shown < .01) shown = 1;
      progressTo(shown);
      if (shown < 1) { raf = requestAnimationFrame(tick); return; }
      finish().then(() => { root.remove(); document.documentElement.style.overflow = ""; onDone?.(); resolve(); });
    };
    raf = requestAnimationFrame(tick);
  });
  return { done };
}
