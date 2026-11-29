/* Op Art — bold black and white bands, bent by slow invisible lenses so the
   page seems to bulge and breathe, in the spirit of 1960s optical art. The
   bulges pick up a warm tint. The cursor is a third lens.

   opArt(el, { ink: "#0E0E0E", paper: "#F2F0EB", accent: "#EE4B2B", bands: 16, bulge: 1 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function opArt(el, { ink = "#0E0E0E", paper = "#F2F0EB", accent = "#EE4B2B", bands = 16, bulge = 1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.5,
    uniforms: { uInk: ink, uPaper: paper, uAcc: accent, uBands: bands, uBulge: bulge },
    frag: `
uniform vec3 uInk, uPaper, uAcc; uniform float uBands, uBulge;
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  vec2 m = (uMouse - .5) * vec2(uRes.x / uRes.y, 1.);
  vec2 c1 = vec2(sin(uTime * .23) * .5, cos(uTime * .31) * .22);
  vec2 c2 = vec2(cos(uTime * .17 + 2.) * .6, sin(uTime * .27 + 1.) * .28);
  float d = .45 * exp(-dot(p - c1, p - c1) * 7.) + .3 * exp(-dot(p - c2, p - c2) * 10.) + .5 * uHover * exp(-dot(p - m, p - m) * 12.);
  float k = 1. + d * uBulge * 2.2;                       // how much the lens magnifies here
  float y = p.y + sin(p.x * 2.6 + uTime * .5) * .035;
  float v = y * k * uBands + d * uBulge * 2. + uTime * .3;
  float s = sin(v * 3.14159265);
  float w = clamp(uBands * k * 3.14159265 / uRes.y * 1.4, .01, 1.);   // about a pixel of blend, wider where bands crowd
  vec3 light = mix(uPaper, mix(uPaper, uAcc, .85), smoothstep(.12, .5, d));
  vec3 col = mix(uInk, light, smoothstep(-w, w, s));
  col *= 1. - .25 * smoothstep(.55, 1.2, length(p * vec2(.8, 1.)));
  gl_FragColor = vec4(col, 1.);
}` });
}
