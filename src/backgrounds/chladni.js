/* Chladni — sand on a vibrating plate. When the tone changes the grains
   shiver loose and gather along the new still lines, drawing one symmetric
   figure after another. Touch the plate with the cursor to send a ripple.

   chladni(el, { plate: "#16130F", sand: "#F2D9A6", grain: 1, hold: 1 })
   hold = how long each figure stays (1 is about ten seconds).              */
import { shaderCanvas } from "../core/shader-canvas.js";

export function chladni(el, { plate = "#16130F", sand = "#F2D9A6", grain = 1, hold = 1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.5,
    uniforms: { uPlate: plate, uSand: sand, uGrain: grain, uHold: hold },
    frag: `
uniform vec3 uPlate, uSand; uniform float uGrain, uHold;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float h1(float x){ return fract(sin(x * 91.7) * 4375.85); }
float ch(vec2 p, vec2 nm){ float P = 3.14159265;
  return cos(nm.x * P * p.x) * cos(nm.y * P * p.y) - cos(nm.y * P * p.x) * cos(nm.x * P * p.y); }
vec2 mode(float k){ float n = 1. + floor(h1(k) * 5.); return vec2(n, n + 1. + floor(h1(k + .37) * 4.)); }
void main(){
  float s = min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / s * 2.;
  float T = uTime * .1 / uHold, k = floor(T), f = smoothstep(.55, .95, fract(T));
  float v = mix(ch(p, mode(k)), ch(p, mode(k + 1.)), f);
  vec2 m = (uMouse * uRes - .5 * uRes) / s * 2.;
  float dm = length(p - m);
  v += uHover * .35 * sin(dm * 16. - uTime * 6.) * exp(-dm * 2.2);
  float shake = sin(3.14159 * f);                          // grains loosen while the tone changes
  float density = 1. - smoothstep(0., .09 + .25 * shake, abs(v));
  vec2 cell = floor(gl_FragCoord.xy / (1.2 * uGrain));
  float r = hash(cell + floor(uTime * (2. + 18. * shake)) * shake * 7.3);
  float grains = step(r, density * .95) * (.7 + .3 * hash(cell * 1.7));
  vec3 col = uPlate * (1.15 - .2 * length(p));
  col = mix(col, uSand, grains);
  col += uSand * density * .06;
  gl_FragColor = vec4(col, 1.);
}` });
}
