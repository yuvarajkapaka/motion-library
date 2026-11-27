/* Type scale — font sizes that grow by one ratio per step, and are fluid:
   each size slides smoothly between a phone value and a desktop value with
   clamp(), so there are no breakpoint jumps.

   typeScale({ base: [16, 19], ratio: [1.2, 1.333], steps: [-2, 6] })
     → [{ step: -2, min, max, css: "clamp(…)" }, …]
   typeScaleCSS(...)  → ":root { --step--2: clamp(…); … --step-6: clamp(…); }"   */
export const RATIOS = {
  "Minor second": 1.067, "Major second": 1.125, "Minor third": 1.2, "Major third": 1.25,
  "Perfect fourth": 1.333, "Augmented fourth": 1.414, "Perfect fifth": 1.5, "Golden ratio": 1.618,
};

const r = n => Math.round(n * 100) / 100;

export function typeScale({ base = [16, 19], ratio = [1.2, 1.333], steps = [-2, 6], viewport = [360, 1440] } = {}) {
  const [b0, b1] = Array.isArray(base) ? base : [base, base];
  const [q0, q1] = Array.isArray(ratio) ? ratio : [ratio, ratio];
  const [v0, v1] = viewport;
  const out = [];
  for (let s = steps[0]; s <= steps[1]; s++) {
    const min = b0 * q0 ** s, max = b1 * q1 ** s;
    const slope = (max - min) / (v1 - v0), intercept = min - slope * v0;          // px = intercept + slope · vw
    const lo = Math.min(min, max), hi = Math.max(min, max);
    out.push({ step: s, min: r(min), max: r(max),
      css: `clamp(${r(lo / 16)}rem, ${r(intercept / 16)}rem + ${r(slope * 100)}vw, ${r(hi / 16)}rem)` });
  }
  return out;
}

export function typeScaleCSS(opts, { selector = ":root", prefix = "--step-" } = {}) {
  return `${selector} {\n${typeScale(opts).map(s => `  ${prefix}${s.step}: ${s.css};`).join("\n")}\n}`;
}
