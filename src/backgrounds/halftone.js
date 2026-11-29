/* Halftone — a print-style dot screen. Dot sizes follow a slow moving
   gradient, so shapes drift across the page; the cursor swells the dots.

   halftone(el, { ink: "#EE4B2B", paper: "#0E0E0E", cell: 12, angle: 22 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function halftone(el, { ink = "#EE4B2B", paper = "#0E0E0E", cell = 12, angle = 22, speed = 1 } = {}) {
  const r = Math.min(devicePixelRatio || 1, 2);
  return shaderCanvas(el, {
    speed, dpr: 2, adaptive: false,   // pixel-sized pattern: keep it exact
    uniforms: { uInk: ink, uPaper: paper, uCell: cell * r, uAngle: angle * Math.PI / 180 },
    frag: `
uniform vec3 uInk, uPaper; uniform float uCell, uAngle;
${NOISE}
void main(){
  float c = cos(uAngle), s = sin(uAngle);
  vec2 g = mat2(c, -s, s, c) * gl_FragCoord.xy / uCell;           // rotated screen, in cells
  vec2 id = floor(g) + .5;
  vec2 cp = mat2(c, s, -s, c) * id * uCell;                         // cell centre in pixels
  float k = min(uRes.x, uRes.y);
  vec2 uv = cp / k;
  float t = uTime * .09;
  float v = fbm(vec3(uv * 1.7, t)) + .25 * sin(uv.x * 2.5 + uv.y * 1.5 + uTime * .35);
  v = smoothstep(-.45, .55, v);
  float md = length(cp - uMouse * uRes) / k;
  v = max(v, uHover * smoothstep(.28, 0., md));
  float rad = sqrt(v) * .66;                                         // .707 = dots touch
  float d = length(g - id);
  float aa = 1.4 / uCell;
  gl_FragColor = vec4(mix(uPaper, uInk, smoothstep(rad + aa, rad - aa, d)), 1.);
}` });
}
