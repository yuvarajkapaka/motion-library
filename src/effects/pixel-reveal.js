/* Pixel Reveal — an image arrives in steps: chunky pixels that sharpen into
   the real picture ("depixel"), or a cover that breaks away in random
   blocks ("blocks"). Plays when the image scrolls into view.

   pixelReveal(img, { mode: "depixel" | "blocks", color: "#0E0E0E", steps: 6, duration: 1100 })   */
import { inView, reduced } from "../core/util.js";

export function pixelReveal(img, { mode = "depixel", color = "#0E0E0E", steps = 6, block = 40, duration = 1100, trigger = "view" } = {}) {
  const host = img.parentElement;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  host.append(canvas);
  const ctx = canvas.getContext("2d");
  let raf = 0;

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(img.clientWidth * dpr) || 1; canvas.height = Math.round(img.clientHeight * dpr) || 1;
  };
  // Draws the image the way object-fit: cover would, at a chosen resolution.
  const drawCover = (scale) => {
    const W = canvas.width, H = canvas.height, w = Math.max(1, Math.round(W * scale)), h = Math.max(1, Math.round(H * scale));
    const r = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / r, sh = h / r;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(canvas, 0, 0, w, h, 0, 0, W, H);                        // blow the tiny copy back up, pixelated
  };
  const cover = () => { size(); ctx.fillStyle = color; ctx.fillRect(0, 0, canvas.width, canvas.height); canvas.style.opacity = "1"; };

  const play = async () => {
    cancelAnimationFrame(raf);
    if (reduced()) { canvas.style.opacity = "0"; return; }
    if (!img.complete) await new Promise(r => img.addEventListener("load", r, { once: true }));
    cover();
    const W = canvas.width, H = canvas.height, t0 = performance.now();
    if (mode === "blocks") {
      const b = block * Math.min(devicePixelRatio || 1, 2), cols = Math.ceil(W / b), rows = Math.ceil(H / b);
      const order = [...Array(cols * rows).keys()].sort(() => Math.random() - .5);
      let done = 0;
      const tick = now => {
        const target = Math.floor(Math.min(1, (now - t0) / duration) * order.length);
        for (; done < target; done++) { const i = order[done]; ctx.clearRect((i % cols) * b, Math.floor(i / cols) * b, b, b); }
        if (done < order.length) raf = requestAnimationFrame(tick); else canvas.style.opacity = "0";
      };
      raf = requestAnimationFrame(tick);
    } else {
      const tick = now => {
        const p = Math.min(1, (now - t0) / duration), step = Math.min(steps - 1, Math.floor(p * steps));
        if (p >= 1) { canvas.style.opacity = "0"; return; }
        drawCover(Math.pow(2, step) / Math.pow(2, steps + 1));           // 1/128, 1/64 … 1/4 of full size
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
  };
  canvas.style.transition = "opacity .25s";
  let stop = () => {};
  if (trigger === "view") { cover(); stop = inView(img, play, { threshold: .35 }); } else canvas.style.opacity = "0";
  return { play, destroy() { stop(); cancelAnimationFrame(raf); canvas.remove(); } };
}
