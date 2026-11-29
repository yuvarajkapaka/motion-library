/* Frame budget — shared by every animated canvas in the library.

   pacer(fps)  Steady frame pacing. On a 120/144/165 Hz screen a background does
               not need to redraw every refresh; this picks a whole number of
               refreshes per draw (165 Hz at fps 60 draws every 3rd refresh, 55 fps,
               evenly spaced) instead of the uneven 3-3-2 rhythm a plain timer gives.
               When frames are already slow it never skips any.

   governor    Every shader canvas on the page draws in the same browser frame, so
               slow frames mean the GPU is over budget for all of them together.
               When frames run slow, every canvas renders at a lower resolution
               (CSS still stretches it to full size); when there is headroom again,
               resolution climbs back. A scale that proved too slow becomes a
               ceiling that lifts slowly, so it settles instead of oscillating.      */

let vsync = 1000 / 60;            // estimated refresh interval, ms
let lastTick = 0;

/** Call once per animation frame (extra calls in the same frame are ignored). */
function tick(now) {
  if (now === lastTick) return false;
  const dt = lastTick ? now - lastTick : 0; lastTick = now;
  if (!dt || dt > 250) return false;               // first frame, or the tab was away
  // Drop quickly toward the shortest interval seen, rise very slowly (the screen may change).
  vsync = dt < vsync ? vsync * .7 + dt * .3 : vsync + (dt - vsync) * .002;
  governor.sample(dt);
  return true;
}

export function pacer(fps = 60) {
  let prev = 0;
  return now => {                                  // true when this frame should draw
    tick(now);
    if (!fps || fps >= 240) { prev = now; return true; }
    const every = Math.max(1, Math.round(1000 / fps / vsync));
    if (prev && now - prev < every * vsync - vsync * .5) return false;
    prev = now; return true;
  };
}

const SLOW = 1000 / 38, FAST = 1000 / 54, MIN = .4;
export const governor = {
  scale: 1,
  ceil: 1,
  avg: 0,
  calm: 0,
  cool: 0,
  subs: new Set(),
  /** Register a callback that re-sizes its canvas when the scale changes. Returns an unsubscribe. */
  watch(fn) { this.subs.add(fn); return () => { this.subs.delete(fn); if (!this.subs.size) this.reset(); }; },
  reset() { this.avg = 0; this.calm = 0; this.cool = 0; },
  set(s) { s = Math.max(MIN, Math.min(1, s)); if (Math.abs(s - this.scale) < .01) return; this.scale = s; this.cool = 40; this.subs.forEach(f => f()); },
  sample(dt) {
    if (!this.subs.size) return;
    this.avg = this.avg ? this.avg + (dt - this.avg) * .08 : dt;
    this.ceil = Math.min(1, this.ceil + .0004);                       // a past ceiling lifts over ~15 s
    if (this.cool > 0) { this.cool--; return; }
    if (this.avg > SLOW && this.scale > MIN) { this.ceil = Math.max(MIN, this.scale * .95); this.calm = 0; this.set(this.scale * .8); }
    else if (this.avg < FAST && this.scale < this.ceil) { if (++this.calm > 90) { this.calm = 0; this.set(Math.min(this.ceil, this.scale * 1.12)); } }
    else this.calm = 0;
  },
};
