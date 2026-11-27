/* Scroll Steps — a pinned picture that changes as you read. Steps of text
   scroll past beside it; the step crossing the middle of the screen becomes
   active, and its picture wipes up over the one before. Scrolling back peels
   it off again, like a stack of prints.

   scrollSteps(root, { steps: "[data-step]", frames: "[data-frame]", line: .5, onChange })

   Styling hooks (the look lives in your CSS):
     .is-active     on the current step and its frame
     .is-shown      on every frame up to and including the current one
     --steps-progress  0 to 1 on the root, for a progress rail
   Pin the frame column with position: sticky. Nothing here listens to scroll:
   one IntersectionObserver watches a thin band across the screen.          */
export function scrollSteps(root, { steps = "[data-step]", frames = "[data-frame]", line = .5, onChange } = {}) {
  const S = [...root.querySelectorAll(steps)], F = [...root.querySelectorAll(frames)];
  let current = -1;
  const set = i => {
    if (i === current || i < 0) return;
    current = i;
    S.forEach((s, k) => s.classList.toggle("is-active", k === i));
    F.forEach((f, k) => { f.classList.toggle("is-active", k === i); f.classList.toggle("is-shown", k <= i); });
    root.style.setProperty("--steps-progress", S.length > 1 ? i / (S.length - 1) : 1);
    onChange?.(i, S[i], F[i]);
  };
  // A band 1% tall at `line` down the viewport: whichever step overlaps it is the active one.
  const top = Math.round(line * 100);
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) set(S.indexOf(e.target)); }),
    { rootMargin: `-${top}% 0px -${99 - top}% 0px` });
  S.forEach(s => io.observe(s));
  set(0);
  return { set, get index() { return current; }, destroy() { io.disconnect(); } };
}
