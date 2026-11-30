/* Floating Label — the label sits inside the field like a placeholder and
   floats up, smaller, when you focus or type. An underline grows outward
   from exactly where you clicked. A field that fails validation gives a
   short shake and turns red until it is fixed.

   floatLabel(fields, { color: "#EE4B2B" })
   Each field is a wrapper holding an <input> (or <textarea>) and its <label>:
   <div class="fl"><input id="email" type="email" required><label for="email">Email</label></div>   */
import { reduced } from "../core/util.js";

let styled = false;
function style() {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `
.fl { position: relative; display: block; padding-top: 1.1em; --fl-c: var(--fl); }
.fl :is(input, textarea) { display: block; width: 100%; padding: .55em 0 .5em; border: 0; border-bottom: 1px solid rgba(127, 127, 127, .55); border-radius: 0; background: transparent; color: inherit; font: inherit; outline: none; }
.fl label { position: absolute; left: 0; top: 1.65em; transform-origin: left top; pointer-events: none; opacity: .6; transition: transform .38s cubic-bezier(.16, 1, .3, 1), opacity .2s, color .2s; }
.fl.is-up label { transform: translateY(-1.5em) scale(.76); opacity: 1; }
.fl.is-focus label { color: var(--fl-c); }
.fl-line { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--fl-c); transform: scaleX(0); transition: transform .5s cubic-bezier(.16, 1, .3, 1); pointer-events: none; }
.fl.is-focus .fl-line, .fl.is-invalid .fl-line { transform: none; }
.fl.is-invalid { --fl-c: #FF5A5A; }
.fl.is-invalid label { color: #FF5A5A; }
@media (prefers-reduced-motion: reduce) { .fl label, .fl-line { transition: none; } }`;
  document.head.append(s);
}

export function floatLabel(fields, { color = "#EE4B2B" } = {}) {
  style();
  const still = reduced();
  const list = fields.length !== undefined ? [...fields] : [fields];
  const offs = list.map(f => {
    const input = f.querySelector("input, textarea"); if (!input) return () => {};
    f.classList.add("fl"); f.style.setProperty("--fl", color);
    const line = document.createElement("i"); line.className = "fl-line"; line.setAttribute("aria-hidden", "true"); f.append(line);
    const up = () => f.classList.toggle("is-up", f.classList.contains("is-focus") || input.value !== "");
    const check = () => {
      const bad = input.value !== "" && !input.checkValidity();
      if (bad && !f.classList.contains("is-invalid") && !still) f.animate([{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "none" }], { duration: 360, easing: "ease-in-out" });
      f.classList.toggle("is-invalid", bad); input.setAttribute("aria-invalid", String(bad));
    };
    const onDown = e => { const b = f.getBoundingClientRect(); line.style.transformOrigin = `${e.clientX - b.left}px 50%`; };   // the line grows from the click
    const onFocus = () => { if (!line.style.transformOrigin) line.style.transformOrigin = "0 50%"; f.classList.add("is-focus"); up(); };
    const onBlur = () => { f.classList.remove("is-focus"); up(); check(); line.style.transformOrigin = ""; };
    const onInput = () => { up(); if (f.classList.contains("is-invalid") && input.checkValidity()) f.classList.remove("is-invalid"); };
    input.addEventListener("pointerdown", onDown); input.addEventListener("focus", onFocus); input.addEventListener("blur", onBlur); input.addEventListener("input", onInput);
    up();
    return () => { input.removeEventListener("pointerdown", onDown); input.removeEventListener("focus", onFocus); input.removeEventListener("blur", onBlur); input.removeEventListener("input", onInput); line.remove(); };
  });
  return { destroy() { offs.forEach(f => f()); } };
}
