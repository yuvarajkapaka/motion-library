/* Roll Link — on hover, each letter of a link rolls up and a fresh copy
   rolls in from below, one letter after another. The premium nav hover.

   rollLink(document.querySelectorAll("nav a"), { color: "#EE4B2B", stagger: 18 })   */
let styled = false;
function style() {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `.mx-roll { display: inline-flex; }
.mx-roll-c { display: inline-block; height: 1.15em; line-height: 1.15em; overflow: hidden; vertical-align: top; }
.mx-roll-i { display: flex; flex-direction: column; transition: transform var(--mx-d, 450ms) cubic-bezier(.65, 0, .35, 1); }
.mx-roll-i > span { display: block; height: 1.15em; }
.mx-roll-i > span + span { color: var(--mx-roll-color, inherit); }
.mx-roll:hover .mx-roll-i, .mx-roll:focus-visible .mx-roll-i { transform: translateY(-50%); }
@media (prefers-reduced-motion: reduce) { .mx-roll-i { transition: none; } }`;
  document.head.append(s);
}

export function rollLink(links, { color, duration = 450, stagger = 18 } = {}) {
  style();
  const list = links.length !== undefined ? [...links] : [links];
  list.forEach(a => {
    const text = a.textContent.trim();
    a.setAttribute("aria-label", text);
    a.textContent = "";
    a.classList.add("mx-roll");
    a.style.setProperty("--mx-d", duration + "ms");
    if (color) a.style.setProperty("--mx-roll-color", color);
    [...text].forEach((ch, i) => {
      const c = document.createElement("span"); c.className = "mx-roll-c"; c.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span"); inner.className = "mx-roll-i"; inner.style.transitionDelay = i * stagger + "ms";
      const glyph = ch === " " ? " " : ch;
      inner.innerHTML = `<span>${glyph}</span><span>${glyph}</span>`;
      c.append(inner); a.append(c);
    });
  });
  return { destroy() {} };
}
