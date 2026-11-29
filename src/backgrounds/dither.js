/* Dither Gradient — a slowly moving gradient rendered with an ordered
   (Bayer) dither pattern in two colours, like a 1-bit screen or risograph.
   The cursor brightens a soft pool of pixels.

   dither(el, { ink: "#0E0E0E", paper: "#EE4B2B", pixel: 3 })              */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function dither(el, { ink = "#0E0E0E", paper = "#EE4B2B", pixel = 3, speed = 1, contrast = 1 } = {}) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  return shaderCanvas(el, {
    speed, dpr: 2, adaptive: false,   // pixel-sized pattern: keep it exact
    uniforms: { uInk: ink, uPaper: paper, uPx: pixel * dpr, uC: contrast },
    frag: `
uniform vec3 uInk, uPaper; uniform float uPx, uC;
${NOISE}
float bayer4(vec2 p){                                             // 4x4 Bayer threshold, 0..1
  p = mod(floor(p), 4.);
  float x = p.x, y = p.y;
  float m = mod(x, 2.) * 2. + mod(y, 2.) * 3. - mod(x, 2.) * mod(y, 2.) * 4.;
  float big = mod(floor(x / 2.), 2.) * 2. + mod(floor(y / 2.), 2.) * 3. - mod(floor(x / 2.), 2.) * mod(floor(y / 2.), 2.) * 4.;
  return (m * 4. + big + .5) / 16.;
}
void main(){
  vec2 cell = floor(gl_FragCoord.xy / uPx);
  vec2 uv = cell * uPx / uRes;
  vec2 p = uv * vec2(uRes.x / uRes.y, 1.);
  float t = uTime * .06;
  float v = fbm(vec3(p * 1.6, t)) * .55 + .5 + (uv.y - .5) * .35;
  v += uHover * .35 * exp(-length((uv - uMouse) * vec2(uRes.x / uRes.y, 1.)) * 6.);
  v = (v - .5) * uC + .5;
  float on = step(bayer4(cell), v);
  gl_FragColor = vec4(mix(uInk, uPaper, on), 1.);
}` });
}
