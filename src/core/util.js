/* Shared helpers for the effects. */
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

/** One easing language for the library: things arrive fast and settle soft. */
export const EASE = {
  arrive: "cubic-bezier(.16, 1, .3, 1)",   // like power4.out / expo.out
  wipe: "cubic-bezier(.65, 0, .35, 1)",    // like power3.inOut
  exit: "cubic-bezier(.4, 0, 1, 1)",
};

/** Call fn when el scrolls into view (once by default). Returns a disconnect function. */
// Default: fire when the element's top passes 88% of the viewport height. (A percentage threshold would
// never fire for elements taller than a few screens, such as a long list on a phone.)
export function inView(el, fn, { threshold = 0, rootMargin = "0px 0px -12% 0px", once = true } = {}) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    fn(e.target); if (once) io.unobserve(e.target);
  }), { threshold, rootMargin });
  io.observe(el);
  return () => io.disconnect();
}

/** Run update() at most once per frame while the page scrolls or resizes, but only while el is within
    `margin` of the viewport, so the layout reads inside update() cost nothing while el is far away.
    It runs once more as el leaves, so a fast fling still lands on the exact end state.
    Returns a function that stops it. */
export function onScrollFrame(el, update, { margin = "100px 0px" } = {}) {
  let raf = 0, near = false;
  const run = () => { raf = 0; update(); };
  const on = () => { if (near && !raf) raf = requestAnimationFrame(run); };
  const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; near ? on() : update(); }, { rootMargin: margin });
  io.observe(el);
  addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
  update();
  return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
}

/** Split an element's text into spans (chars, words or lines). Keeps the text readable to screen readers. */
export function split(el, by = "chars") {
  if (el.dataset.splitDone) return [...el.querySelectorAll(".mx-unit")];
  const text = el.textContent.trim().replace(/\s+/g, " ");
  el.setAttribute("aria-label", text);
  el.textContent = "";
  const words = text.split(" ");
  const units = [];
  words.forEach((w, wi) => {
    const word = document.createElement("span");
    word.className = "mx-word"; word.setAttribute("aria-hidden", "true");
    word.style.cssText = "display:inline-block;white-space:nowrap";
    if (by === "chars") {
      [...w].forEach(ch => {
        const mask = document.createElement("span"); mask.style.cssText = "display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em";
        const u = document.createElement("span"); u.className = "mx-unit"; u.textContent = ch; u.style.display = "inline-block";
        mask.append(u); word.append(mask); units.push(u);
      });
    } else {
      word.textContent = w; word.classList.add("mx-unit"); units.push(word);
    }
    el.append(word);
    if (wi < words.length - 1) el.append(" ");
  });
  if (by === "lines") {
    // Group words by their rendered line, then wrap each line in a mask.
    const lines = [];
    units.forEach(u => { const top = u.offsetTop; const last = lines[lines.length - 1];
      if (!last || Math.abs(last.top - top) > 2) lines.push({ top, words: [u] }); else last.words.push(u); });
    el.textContent = "";
    const out = lines.map(l => {
      const mask = document.createElement("span"); mask.style.cssText = "display:block;overflow:hidden;padding-bottom:.08em;margin-bottom:-.08em"; mask.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span"); inner.className = "mx-unit"; inner.style.display = "block";
      inner.textContent = l.words.map(w => w.textContent).join(" ");
      mask.append(inner); el.append(mask); return inner;
    });
    el.dataset.splitDone = "1"; return out;
  }
  el.dataset.splitDone = "1";
  return units;
}
