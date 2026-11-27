/* Border Beam — a short streak of light travels around a card's border
   forever, with a soft glow behind it. Each card's beam runs out of step
   with the others, so a grid feels alive without flashing.

   borderBeam(cards, { colors: ["#EE4B2B", "#FFD2C4"], duration: 5, width: 1.5, length: 70 })   */
let ready = false;
function setup() {
  if (ready) return; ready = true;
  try { CSS.registerProperty({ name: "--mx-beam", syntax: "<angle>", inherits: false, initialValue: "0deg" }); } catch { /* already registered */ }
  const s = document.createElement("style");
  s.textContent = `@keyframes mx-beam { to { --mx-beam: 360deg; } }
.mx-beam { position: absolute; inset: 0; z-index: 1; border-radius: inherit; padding: var(--mx-bw); pointer-events: none;
  background: conic-gradient(from var(--mx-beam), transparent 0deg, transparent calc(360deg - var(--mx-bl)), var(--mx-c1) calc(360deg - var(--mx-bl) * .45), var(--mx-c2) 360deg);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  animation: mx-beam var(--mx-dur) linear infinite; }
.mx-beam.mx-beam-glow { filter: blur(10px); opacity: .75; padding: calc(var(--mx-bw) * 3); }
@media (prefers-reduced-motion: reduce) { .mx-beam { animation: none; --mx-beam: 220deg; } }`;
  document.head.append(s);
}

export function borderBeam(cards, { colors = ["#EE4B2B", "#FFD2C4"], duration = 5, width = 1.5, length = 70, glow = true } = {}) {
  setup();
  const list = cards.length !== undefined ? [...cards] : [cards];
  const made = [];
  list.forEach((card, i) => {
    if (getComputedStyle(card).position === "static") card.style.position = "relative";
    (glow ? ["mx-beam mx-beam-glow", "mx-beam"] : ["mx-beam"]).forEach(cls => {
      const s = document.createElement("span"); s.className = cls; s.setAttribute("aria-hidden", "true");
      s.style.cssText = `--mx-bw:${width}px;--mx-bl:${length}deg;--mx-c1:${colors[0]};--mx-c2:${colors[1] || colors[0]};--mx-dur:${duration}s;animation-delay:${(-i * duration * .37).toFixed(2)}s`;
      card.append(s); made.push(s);
    });
  });
  return { destroy() { made.forEach(s => s.remove()); } };
}
