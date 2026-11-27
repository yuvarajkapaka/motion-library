/* Liquid Chrome — molten polished metal folding slowly; bright reflections
   slide along each fold. The cursor presses a dent into the surface.

   liquidChrome(el, { tint: "#EE4B2B", scale: 1 })                          */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function liquidChrome(el, { tint = "#EE4B2B", dark = "#050608", scale = 1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uTint: tint, uDark: dark, uScale: scale },
    frag: `
uniform vec3 uTint, uDark; uniform float uScale;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y) * uScale;
  vec2 m = (uMouse - .5) * vec2(uRes.x / uRes.y, 1.) * uScale;
  float md = length(p - m);
  p += (p - m) * uHover * .35 * exp(-md * md * 9.);              // dent around the cursor
  float t = uTime * .07;
  p *= .55;                                                         // big, slow folds
  vec2 q = vec2(fbm(vec3(p, t)), fbm(vec3(p + 4.7, t)));
  float f = fbm(vec3(p * 1.1 + q * 1.3, t * .8));
  float h = f * 1.7 + q.x * .6;
  float band = pow(.5 + .5 * cos(h * 5.2), 1.5);                   // reflection bands
  vec3 col = mix(uDark, vec3(.93, .94, .96), band);
  col = mix(col, uTint * .9, (1. - band) * smoothstep(.1, .6, q.y + .3) * .55);   // tinted shadows
  col += pow(band, 14.) * .35;                                      // hot highlight
  col *= 1. - .35 * pow(length(uv - .5) * 1.25, 2.);
  gl_FragColor = vec4(col, 1.);
}` });
}
