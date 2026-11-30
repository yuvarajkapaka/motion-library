/* Page Transition — smooth cover-then-reveal between pages of a normal
   multi-page site. Clicking a same-site link covers the screen, the browser
   navigates, and the next page uncovers. Eleven styles:
     "wipe":   a colour panel wipes across, then off the other side
     "circle": a circle grows from the point you clicked until it fills the screen
     "stack":  two panels (accent, then dark) slide up in quick succession
     "blinds": vertical strips grow up one after another, then lift away in turn
     "pixels": the screen fills with squares in a diagonal shimmer, then they wink out
     "curve":  a panel rises with a curved leading edge that flattens as it lands
     "doors":  two halves slide in from the sides and meet, then part again
     "slices": horizontal bars shoot in from alternating sides, then carry on out
     "diamond": a diamond grows from the point you clicked, then shrinks away to the centre
     "wave":   a panel with a wavy leading edge rises over the page, then carries on up
     "shutter": horizontal slats close from the middle outward, then open from the edges in
   Add this to EVERY page. Links with target="_blank", download, a hash only,
   or data-no-transition are left alone; so are modified clicks (Ctrl/Cmd).

   pageTransition({ style: "circle", color: "#0E0E0E", accent: "#EE4B2B" })
   Returns { cover(x, y), uncover() } so you can also run it by hand.        */
import { reduced, EASE } from "../core/util.js";

export function pageTransition({ style = "wipe", color = "#0E0E0E", accent = "#EE4B2B", duration = 700, intercept = true, pieces } = {}) {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;z-index:2147483500;pointer-events:none";
  document.body.append(layer);
  const opts = { duration, easing: EASE.wipe, fill: "forwards" };
  const panel = bg => { const p = document.createElement("div"); p.style.cssText = `position:absolute;inset:0;background:${bg};transform:translateY(100%)`; layer.append(p); return p; };
  let parts = [];
  const all = list => Promise.all(list.map(a => a.finished));

  const STYLES = {
    wipe: {
      build: () => [panel(color)],
      cover: ([a]) => a.animate([{ transform: "translateX(-100%)" }, { transform: "none" }], opts).finished,
      uncover: ([a]) => a.animate([{ transform: "none" }, { transform: "translateX(100%)" }], opts).finished,
    },
    circle: {
      build: () => [panel(color)],
      cover: ([a], x, y) => { const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); a.style.transform = "none";
        return a.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], opts).finished; },
      uncover: ([a]) => a.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration * .6, easing: "ease-out", fill: "forwards" }).finished,
    },
    stack: {
      build: () => [panel(accent), panel(color)],
      cover: ([a, b]) => all([a.animate([{ transform: "translateY(100%)" }, { transform: "none" }], opts), b.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { ...opts, delay: 120 })]),
      uncover: ([a, b]) => all([b.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], opts), a.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { ...opts, delay: 120 })]),
    },
    blinds: {
      build: () => { const n = pieces || 6; return Array.from({ length: n }, (_, i) => { const p = panel(color);
        Object.assign(p.style, { left: `${(i / n) * 100}%`, right: "auto", width: `calc(${100 / n}% + 1px)`, transform: "scaleY(0)", transformOrigin: "bottom" }); return p; }); },
      cover: ps => all(ps.map((p, i) => { p.style.transformOrigin = "bottom"; return p.animate([{ transform: "scaleY(0)" }, { transform: "none" }], { ...opts, duration: duration * .8, delay: i * 55 }); })),
      uncover: ps => all(ps.map((p, i) => { p.style.transformOrigin = "top"; return p.animate([{ transform: "none" }, { transform: "scaleY(0)" }], { ...opts, duration: duration * .8, delay: i * 55 }); })),
      shown: ps => ps.forEach(p => { p.style.transform = "none"; }), hidden: ps => ps.forEach(p => { p.style.transform = "scaleY(0)"; }),
    },
    pixels: {
      build: () => {
        const cols = pieces || 14, size = innerWidth / cols, rows = Math.ceil(innerHeight / size), out = [];
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
          const p = panel(color);
          Object.assign(p.style, { inset: "auto", left: `${x * size}px`, top: `${y * size}px`, width: `${size + 1}px`, height: `${size + 1}px`, transform: "none", opacity: 0 });
          p.dataset.d = ((x + y) / (cols + rows - 2)) * .75 + Math.random() * .25;   // diagonal, with a shimmer
          out.push(p);
        }
        return out;
      },
      cover: ps => all(ps.map(p => p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: p.dataset.d * duration, fill: "forwards" }))),
      uncover: ps => all(ps.map(p => p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: p.dataset.d * duration, fill: "forwards" }))),
      shown: ps => ps.forEach(p => { p.style.opacity = 1; }), hidden: ps => ps.forEach(p => { p.style.opacity = 0; }),
    },
    curve: {
      build: () => [panel(color)],
      cover: ([a]) => a.animate([{ transform: "translateY(100%)", borderTopLeftRadius: "50% 35vh", borderTopRightRadius: "50% 35vh" },
        { transform: "none", borderTopLeftRadius: "50% 0vh", borderTopRightRadius: "50% 0vh" }], { ...opts, duration: duration * 1.1 }).finished,
      uncover: ([a]) => a.animate([{ transform: "none", borderBottomLeftRadius: "50% 0vh", borderBottomRightRadius: "50% 0vh" },
        { transform: "translateY(-100%)", borderBottomLeftRadius: "50% 35vh", borderBottomRightRadius: "50% 35vh" }], { ...opts, duration: duration * 1.1 }).finished,
    },
    doors: {
      build: () => [0, 1].map(i => { const p = panel(color); Object.assign(p.style, { [i ? "left" : "right"]: "50%", transform: `translateX(${i ? 100 : -100}%)` }); return p; }),
      cover: ps => all(ps.map((p, i) => p.animate([{ transform: `translateX(${i ? 100 : -100}%)` }, { transform: "none" }], opts))),
      uncover: ps => all(ps.map((p, i) => p.animate([{ transform: "none" }, { transform: `translateX(${i ? 100 : -100}%)` }], { ...opts, delay: 60 }))),
      hidden: ps => ps.forEach((p, i) => { p.style.transform = `translateX(${i ? 100 : -100}%)`; }),
    },
    slices: {
      build: () => { const n = pieces || 5; return Array.from({ length: n }, (_, i) => { const p = panel(i % 2 ? accent : color);
        Object.assign(p.style, { top: `${(i / n) * 100}%`, bottom: "auto", height: `calc(${100 / n}% + 1px)`, transform: `translateX(${i % 2 ? 100 : -100}%)` }); return p; }); },
      cover: ps => all(ps.map((p, i) => p.animate([{ transform: `translateX(${i % 2 ? 100 : -100}%)` }, { transform: "none" }], { ...opts, duration: duration * .75, delay: i * 60 }))),
      uncover: ps => all(ps.map((p, i) => p.animate([{ transform: "none" }, { transform: `translateX(${i % 2 ? -100 : 100}%)` }], { ...opts, duration: duration * .75, delay: i * 60 }))),
      hidden: ps => ps.forEach((p, i) => { p.style.transform = `translateX(${i % 2 ? 100 : -100}%)`; }),
    },
    diamond: {
      build: () => [panel(color)],
      cover: ([a], x, y) => { const R = Math.max(x, innerWidth - x) + Math.max(y, innerHeight - y); a.style.transform = "none";
        const d = r => `polygon(${x}px ${y - r}px, ${x + r}px ${y}px, ${x}px ${y + r}px, ${x - r}px ${y}px)`;
        return a.animate([{ clipPath: d(0) }, { clipPath: d(R) }], opts).finished; },
      uncover: ([a]) => { const x = innerWidth / 2, y = innerHeight / 2, R = x + y;
        const d = r => `polygon(${x}px ${y - r}px, ${x + r}px ${y}px, ${x}px ${y + r}px, ${x - r}px ${y}px)`;
        return a.animate([{ clipPath: d(R) }, { clipPath: d(0) }], opts).finished; },
      shown: ([a]) => { a.style.transform = "none"; a.style.clipPath = ""; },
    },
    wave: {
      build: () => {
        const p = panel(color);
        Object.assign(p.style, { top: "-80px", bottom: "-80px", background: "none", display: "flex", flexDirection: "column" });
        const wave = flip => `<svg viewBox="0 0 1200 80" preserveAspectRatio="none" style="display:block;flex:none;width:100%;height:80px${flip ? ";transform:scaleY(-1)" : ""}"><path d="M0 80V40Q150 0 300 40T600 40T900 40T1200 40V80Z" fill="${color}"/></svg>`;
        p.innerHTML = wave(false) + `<div style="flex:1;margin:-1px 0;background:${color}"></div>` + wave(true);
        return [p];
      },
      cover: ([a]) => a.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { ...opts, duration: duration * 1.15 }).finished,
      uncover: ([a]) => a.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { ...opts, duration: duration * 1.15 }).finished,
    },
    shutter: {
      build: () => { const n = pieces || 8; return Array.from({ length: n }, (_, i) => { const p = panel(color);
        Object.assign(p.style, { top: `${(i / n) * 100}%`, bottom: "auto", height: `calc(${100 / n}% + 1px)`, transform: "scaleY(0)" });
        p.dataset.d = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2 || 1); return p; }); },     // 0 in the middle, 1 at the edges
      cover: ps => all(ps.map(p => p.animate([{ transform: "scaleY(0)" }, { transform: "none" }], { ...opts, duration: duration * .7, delay: p.dataset.d * duration * .4 }))),
      uncover: ps => all(ps.map(p => p.animate([{ transform: "none" }, { transform: "scaleY(0)" }], { ...opts, duration: duration * .7, delay: (1 - p.dataset.d) * duration * .4 }))),
      shown: ps => ps.forEach(p => { p.style.transform = "none"; }), hidden: ps => ps.forEach(p => { p.style.transform = "scaleY(0)"; }),
    },
  };
  const S = STYLES[style] || STYLES.wipe;
  const shown = S.shown || (ps => ps.forEach(p => { p.style.transform = "none"; }));
  const hidden = S.hidden || (ps => ps.forEach(p => { p.style.transform = "translateY(100%)"; }));
  const rebuild = () => { layer.textContent = ""; parts = S.build(); };
  rebuild();

  const cover = async (x = innerWidth / 2, y = innerHeight / 2) => {
    if (reduced()) return;
    if (style === "pixels") rebuild();          // fit the squares to the current window
    layer.style.pointerEvents = "all";
    await S.cover(parts, x, y);
  };
  const reset = () => { parts.forEach(p => p.getAnimations().forEach(a => a.cancel())); hidden(parts); };
  const uncover = async () => {
    if (reduced()) { layer.style.pointerEvents = "none"; return; }
    await S.uncover(parts);
    layer.style.pointerEvents = "none";
    reset();
  };

  // Arriving from a transition: start covered, then reveal.
  let arrived = false; try { arrived = sessionStorage.getItem("mx-pt") === "1"; sessionStorage.removeItem("mx-pt"); } catch {}
  if (arrived && !reduced()) { shown(parts); layer.style.pointerEvents = "all"; requestAnimationFrame(() => uncover()); }

  const onClick = e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === "_blank" || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    if (reduced()) return;
    e.preventDefault();
    try { sessionStorage.setItem("mx-pt", "1"); } catch {}
    cover(e.clientX, e.clientY).then(() => { location.href = url.href; });
  };
  if (intercept) document.addEventListener("click", onClick);
  // Back/forward cache: if the page is restored, make sure it isn't left covered.
  const onShow = e => { if (e.persisted) { layer.style.pointerEvents = "none"; reset(); } };
  addEventListener("pageshow", onShow);
  return { cover, uncover, destroy() { document.removeEventListener("click", onClick); removeEventListener("pageshow", onShow); layer.remove(); } };
}
