/* Radar — a sweeping beam with a phosphor afterglow over range rings; blips
   flare as the beam passes them, then fade until the next turn. The cursor
   is a contact the beam picks up in the accent colour.

   radar(el, { bg: "#03110B", line: "#2BFF88", contact: "#EE4B2B", rings: 5, rpm: 11 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function radar(el, { bg = "#03110B", line = "#2BFF88", contact = "#EE4B2B", rings = 5, rpm = 11, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.5,
    uniforms: { uBg: bg, uLine: line, uHit: contact, uRings: rings, uSpin: rpm / 60 * 6.2831853 },
    frag: `
uniform vec3 uBg, uLine, uHit; uniform float uRings, uSpin;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float behind(vec2 q, float sweep){ return mod(atan(q.y, q.x) - sweep, 6.2831853); }   // angle since the beam passed
void main(){
  float S = .5 * min(uRes.x, uRes.y) * .92;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / S;
  float r = length(p), px = 1. / S;
  float sweep = -uTime * uSpin;
  float da = behind(p, sweep);
  float inside = 1. - smoothstep(1. - px, 1. + px, r);
  vec3 col = uBg;
  col += uLine * exp(-da * 3.2) * .38 * inside;                                   // afterglow
  col += uLine * (1. - smoothstep(0., px * 2. / max(r, .05), da)) * inside * .9;  // the beam's leading edge
  float fr = fract(r * uRings), dr = min(fr, 1. - fr) / uRings;
  col += uLine * (1. - smoothstep(0., px * 1.2, dr)) * .22 * step(r, 1. + px);   // range rings
  col += uLine * (1. - smoothstep(0., px * 1.2, min(abs(p.x), abs(p.y)))) * .14 * inside;
  col += uLine * (1. - smoothstep(0., px * 2., abs(r - 1.))) * .5;
  vec2 g = floor(p * 4.);                                  // blips: one in some cells of a coarse grid
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = g + vec2(i, j); float h = hash(c);
    if (h < .55) continue;
    vec2 bp = (c + .25 + .5 * vec2(hash(c + 3.1), hash(c + 7.7)) + .06 * vec2(sin(uTime * .1 + h * 9.), cos(uTime * .13 + h * 5.))) / 4.;
    if (length(bp) > .97) continue;
    float glow = exp(-behind(bp, sweep) * 1.1);
    col += uLine * glow * ((1. - smoothstep(px, px * 4., length(p - bp))) * 1.3 + exp(-length(p - bp) * 60.) * .5);
  }
  vec2 m = (uMouse * uRes - .5 * uRes) / S;
  float mg = exp(-behind(m, sweep) * .9) * uHover * step(length(m), 1.);
  col += uHit * mg * ((1. - smoothstep(px * 2., px * 6., length(p - m))) * 1.5 + exp(-length(p - m) * 30.) * .6);
  col += (hash(gl_FragCoord.xy + fract(uTime) * 50.) - .5) * .035;
  col *= .92 + .08 * sin(gl_FragCoord.y * 1.6);                                    // faint scanlines
  gl_FragColor = vec4(col, 1.);
}` });
}
