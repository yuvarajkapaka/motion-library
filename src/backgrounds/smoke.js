/* Smoke — soft plumes curling upward and dissolving, lit from below.
   The cursor stirs the smoke into a swirl.

   smoke(el, { color: "#F2E9E4", bg: "#0B0B0D", glow: "#EE4B2B", density: 1 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function smoke(el, { color = "#EDE6E1", bg = "#0A0A0C", glow = "#EE4B2B", density = 1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1,
    uniforms: { uCol: color, uBg: bg, uGlow: glow, uD: density },
    frag: `
uniform vec3 uCol, uBg, uGlow; uniform float uD;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  float t = uTime * .12;
  vec2 m = (uMouse - .5) * uRes / min(uRes.x, uRes.y);
  // swirl around the cursor
  vec2 d = p - m; float sw = uHover * 1.6 * exp(-dot(d, d) * 6.);
  p = m + mat2(cos(sw), -sin(sw), sin(sw), cos(sw)) * d;
  vec2 q = p * 1.4; q.y -= t * 2.2;                               // drift upward
  vec2 warp = vec2(fbm(vec3(q, t)), fbm(vec3(q + 4.1, t)));
  float s = fbm(vec3(q + warp * 1.6, t * .6)) * .5 + .5;
  s = smoothstep(.42, .95, s) * uD;
  s *= smoothstep(1.15, .15, uv.y) * smoothstep(-.05, .25, uv.y); // fade at top and bottom
  vec3 lit = mix(uGlow, uCol, smoothstep(0., .6, uv.y));          // warm light from below
  vec3 col = mix(uBg, lit, s * .85);
  col += uGlow * .18 * exp(-uv.y * 5.);
  gl_FragColor = vec4(col, 1.);
}` });
}
