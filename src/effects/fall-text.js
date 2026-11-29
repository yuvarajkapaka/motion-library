/* Fall Text — click and the letters lose their grip: they drop one after
   another, tumble, bounce off the floor and walls of their container and
   settle in a heap. A moment later they fly back up into the word.

   fallText(el, { trigger: "click" | "view" | "none", gravity: 2600, bounce: .42, hold: 1400 })
   The floor is el.parentElement unless you pass `floor`.                   */
import { split, inView, reduced, EASE } from "../core/util.js";

export function fallText(el, { floor, trigger = "click", gravity = 2600, bounce = .42, hold = 1400, stagger = 28 } = {}) {
  const units = split(el, "chars");
  units.forEach(u => { u.parentElement.style.overflow = "visible"; u.style.willChange = "transform"; });
  const box = floor || el.parentElement;
  let raf = 0, timer = 0, busy = false;

  const play = () => {
    if (reduced() || busy) return;
    busy = true;
    const f = box.getBoundingClientRect();
    const S = units.map((u, i) => {
      const r = u.getBoundingClientRect();
      return { u, x: 0, y: 0, vx: (Math.random() - .5) * 260, vy: -80 - Math.random() * 220, rot: 0, vr: (Math.random() - .5) * 720,
        start: i * stagger / 1000, floorY: f.bottom - r.bottom, minX: f.left - r.left, maxX: f.right - r.right, rest: false };
    });
    let prev = 0, t = 0;
    const frame = now => {
      const dt = Math.min(.033, prev ? (now - prev) / 1000 : 0); prev = now; t += dt;
      let moving = false;
      for (const s of S) {
        if (t < s.start || s.rest) { moving ||= t < s.start; continue; }
        s.vy += gravity * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
        if (s.y > s.floorY) { s.y = s.floorY; s.vy *= -bounce; s.vx *= .72; s.vr *= .55; if (Math.abs(s.vy) < 90) { s.vy = 0; s.vx *= .9; s.vr *= .8; } }
        if (s.x < s.minX) { s.x = s.minX; s.vx = Math.abs(s.vx) * bounce; }
        if (s.x > s.maxX) { s.x = s.maxX; s.vx = -Math.abs(s.vx) * bounce; }
        if (s.y === s.floorY && Math.abs(s.vx) < 6 && Math.abs(s.vr) < 8) s.rest = true; else moving = true;
        s.u.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) rotate(${s.rot.toFixed(1)}deg)`;
      }
      if (moving && t < 6) { raf = requestAnimationFrame(frame); return; }
      timer = setTimeout(() => {
        const back = S.map((s, i) => s.u.animate([{ transform: s.u.style.transform }, { transform: "none" }],
          { duration: 900, delay: (S.length - 1 - i) * stagger * .8, easing: EASE.arrive }));
        S.forEach(s => { s.u.style.transform = ""; });
        Promise.all(back.map(a => a.finished)).finally(() => { busy = false; });
      }, hold);
    };
    raf = requestAnimationFrame(frame);
  };

  let stop = () => {};
  if (trigger === "click") { el.style.cursor = "pointer"; el.addEventListener("click", play); stop = () => el.removeEventListener("click", play); }
  else if (trigger === "view") stop = inView(el, () => setTimeout(play, 400));
  return { play, destroy() { stop(); cancelAnimationFrame(raf); clearTimeout(timer); units.forEach(u => { u.style.transform = ""; }); } };
}
