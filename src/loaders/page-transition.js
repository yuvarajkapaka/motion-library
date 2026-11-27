/* Page Transition — smooth cover-then-reveal between pages of a normal
   multi-page site. Clicking a same-site link covers the screen, the browser
   navigates, and the next page uncovers. Three styles:
     "wipe":   a colour panel wipes across, then off the other side
     "circle": a circle grows from the point you clicked until it fills the screen
     "stack":  two panels (accent, then dark) slide up in quick succession
   Add this to EVERY page. Links with target="_blank", download, a hash only,
   or data-no-transition are left alone; so are modified clicks (Ctrl/Cmd).

   pageTransition({ style: "circle", color: "#0E0E0E", accent: "#EE4B2B" })
   Returns { cover(x, y), uncover() } so you can also run it by hand.        */
import { reduced, EASE } from "../core/util.js";

export function pageTransition({ style = "wipe", color = "#0E0E0E", accent = "#EE4B2B", duration = 700, intercept = true } = {}) {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;z-index:2147483500;pointer-events:none";
  const panelA = document.createElement("div"), panelB = document.createElement("div");
  [panelA, panelB].forEach(p => { p.style.cssText = "position:absolute;inset:0;transform:translateY(100%)"; layer.append(p); });
  panelA.style.background = style === "stack" ? accent : color; panelB.style.background = color;
  if (style !== "stack") panelB.remove();
  document.body.append(layer);
  const opts = { duration, easing: EASE.wipe, fill: "forwards" };

  const cover = async (x = innerWidth / 2, y = innerHeight / 2) => {
    if (reduced()) return;
    layer.style.pointerEvents = "all";
    if (style === "circle") {
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      panelA.style.transform = "none";
      await panelA.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], opts).finished;
    } else if (style === "stack") {
      panelA.animate([{ transform: "translateY(100%)" }, { transform: "none" }], opts);
      await panelB.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { ...opts, delay: 120 }).finished;
    } else {
      await panelA.animate([{ transform: "translateX(-100%)" }, { transform: "none" }], opts).finished;
    }
  };
  const uncover = async () => {
    if (reduced()) { layer.style.pointerEvents = "none"; return; }
    if (style === "circle") await panelA.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration * .6, easing: "ease-out", fill: "forwards" }).finished;
    else if (style === "stack") {
      panelB.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], opts);
      await panelA.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { ...opts, delay: 120 }).finished;
    } else await panelA.animate([{ transform: "none" }, { transform: "translateX(100%)" }], opts).finished;
    layer.style.pointerEvents = "none";
    [panelA, panelB].forEach(p => p.getAnimations().forEach(a => a.cancel()));
    panelA.style.transform = panelB.style.transform = "translateY(100%)";
  };

  // Arriving from a transition: start covered, then reveal.
  let arrived = false; try { arrived = sessionStorage.getItem("mx-pt") === "1"; sessionStorage.removeItem("mx-pt"); } catch {}
  if (arrived && !reduced()) { panelA.style.transform = "none"; if (style === "stack") panelB.style.transform = "none"; layer.style.pointerEvents = "all"; requestAnimationFrame(() => uncover()); }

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
  const onShow = e => { if (e.persisted) { layer.style.pointerEvents = "none"; [panelA, panelB].forEach(p => { p.getAnimations().forEach(a => a.cancel()); p.style.transform = "translateY(100%)"; }); } };
  addEventListener("pageshow", onShow);
  return { cover, uncover, destroy() { document.removeEventListener("click", onClick); removeEventListener("pageshow", onShow); layer.remove(); } };
}
