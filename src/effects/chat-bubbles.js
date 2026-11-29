/* Chat Bubbles — a conversation that plays itself when it scrolls into
   view. Their side shows a typing indicator first; then each message pops
   out of its tail corner with a small spring, and the thread keeps the
   newest one in view.

   chatBubbles(el, { messages: [{ from: "them", text: "Hey!" }, { from: "me", text: "Hi" }], typing: 900 })
   Returns { play() } to run it again.                                       */
import { inView, reduced } from "../core/util.js";

const POP = "cubic-bezier(.34, 1.56, .64, 1)";

export function chatBubbles(el, { messages = [], typing = 900, pause = 650, loop = false } = {}) {
  el.setAttribute("role", "log"); el.setAttribute("aria-live", "polite");
  const still = reduced();
  let run = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const bubble = (from, html, cls = "") => {
    const b = document.createElement("div"); b.className = `bubble is-${from} ${cls}`; b.innerHTML = html;
    b.style.transformOrigin = from === "me" ? "100% 100%" : "0 100%";
    el.append(b); el.scrollTop = el.scrollHeight;
    if (!still) b.animate([{ opacity: 0, transform: "translateY(10px) scale(.6)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: POP });
    return b;
  };
  async function play() {
    const id = ++run; el.innerHTML = "";
    for (const m of messages) {
      if (id !== run) return;
      if (m.from !== "me" && !still) {
        const dots = bubble(m.from, "<i></i><i></i><i></i>", "is-typing");
        dots.setAttribute("aria-label", "typing");
        await wait(typing + Math.min(1200, m.text.length * 18));
        if (id !== run) return;
        await dots.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.8)" }], { duration: 120, fill: "forwards" }).finished;
        dots.remove();
      } else await wait(still ? 0 : pause);
      if (id !== run) return;
      bubble(m.from, "").textContent = m.text;
      await wait(still ? 0 : pause * .6);
    }
    if (loop && id === run) { await wait(3500); if (id === run) play(); }
  }
  inView(el, play);
  return { play, destroy() { run++; } };
}
