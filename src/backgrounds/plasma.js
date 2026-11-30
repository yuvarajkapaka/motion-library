/* Plasma — the classic demoscene plasma, in a modern palette: sums of
   waves rolling into each other, mapped to a three-colour gradient. Set
   `bands` for a posterised, retro look. The cursor drops a ripple.

   plasma(el, { colors: ["#1B0B3A", "#FF3D7F", "#FFC857"], scale: 3, bands: 0 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function plasma(el, { colors = ["#1B0B3A", "#FF3D7F", "#FFC857"], scale = 3, bands = 0, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1,
    uniforms: { uA: colors[0], uB: colors[1], uC: colors[2] || colors[1], uScale: scale, uBands: bands },
    frag: `
uniform vec3 uA, uB, uC; uniform float uScale, uBands;
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  vec2 p = (uv - .5) * vec2(asp, 1.) * uScale, m = (uMouse - .5) * vec2(asp, 1.) * uScale;
  float t = uTime * .45;
  float v = sin(p.x * 1.3 + t) + sin(p.y * 1.1 + t * .7) + sin((p.x + p.y) * .9 + t * 1.3);
  v += sin(length(p + vec2(sin(t * .6) * 1.6, cos(t * .4) * 1.2)) * 1.9 - t * 1.4);
  v += sin(length(p - vec2(cos(t * .3) * 1.3, sin(t * .5) * 1.5)) * 1.4 + t);
  v += uHover * sin(length(p - m) * 4. - uTime * 4.) * exp(-length(p - m) * .5) * 1.4;
  float s = .5 + .5 * sin(v * 1.15);
  if (uBands > .5) s = (floor(s * uBands) + .5) / uBands;
  vec3 col = s < .5 ? mix(uA, uB, smoothstep(0., 1., s * 2.)) : mix(uB, uC, smoothstep(0., 1., s * 2. - 1.));
  col += (uC - col) * pow(s, 6.) * .5 + pow(max(0., sin(v * 3.4)), 24.) * .12;   // a little glow on the brightest ridges
  col *= 1. - .16 * length(uv - .5);
  gl_FragColor = vec4(col, 1.);
}` });
}
