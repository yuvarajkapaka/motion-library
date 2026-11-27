/* Kaleidoscope — flowing colour mirrored into a slowly turning rosette,
   with dark leading between the shapes like stained glass. The cursor
   shifts what the mirrors see.

   kaleidoscope(el, { colors: ["#1B1446", "#EE4B2B", "#FFD27A"], mirrors: 8 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function kaleidoscope(el, { colors = ["#1B1446", "#EE4B2B", "#FFD27A"], bg = "#07060C", mirrors = 8, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uA: colors[0], uB: colors[1] || colors[0], uC: colors[2] || colors[1] || colors[0], uBg: bg, uN: mirrors },
    frag: `
uniform vec3 uA, uB, uC, uBg; uniform float uN;
${NOISE}
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  float t = uTime * .06, r = length(p);
  float a = atan(p.y, p.x) + t * .6, seg = 6.28318 / uN;
  a = mod(a, seg); a = abs(a - seg * .5);                       // fold into one mirrored wedge
  vec2 q = vec2(cos(a), sin(a)) * r * 2.4 + vec2(t * 1.4, t * .5) + (uMouse - .5) * uHover * .6;
  vec2 w = vec2(fbm(vec3(q, t)), fbm(vec3(q + 3.1, t)));
  float f = fbm(vec3(q + w * 1.6, t * .7));
  vec3 col = mix(uA, uB, smoothstep(-.35, .35, f));
  col = mix(col, uC, smoothstep(.05, .55, w.x) * .75);
  float lead = abs(fract(f * 4.5) - .5);
  col *= .25 + .75 * smoothstep(.0, .11, lead);                 // stained-glass leading
  col += uC * exp(-r * 7.) * .35;
  col = mix(uBg, col, smoothstep(.95, .25, r));
  gl_FragColor = vec4(col, 1.);
}` });
}
