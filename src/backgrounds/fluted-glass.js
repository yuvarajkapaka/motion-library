/* Fluted Glass — soft colour blooms seen through reeded glass. Each reed
   bends the light like a little lens, with a hint of rainbow at its edges.
   One bloom follows the cursor behind the glass.

   flutedGlass(el, { colors: ["#EE4B2B", "#FF9A62", "#7A5CFF", "#FFD2C4"], reeds: 18 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function flutedGlass(el, { colors = ["#EE4B2B", "#FF9A62", "#7A5CFF", "#FFD2C4"], base = "#0E0E10", reeds = 18, refraction = .07, grain = .035, speed = 1, dpr = 1.5 } = {}) {
  const c = i => colors[i % colors.length];
  return shaderCanvas(el, {
    speed, dpr,
    uniforms: { uC0: c(0), uC1: c(1), uC2: c(2), uC3: c(3), uBase: base, uReeds: reeds, uRefr: refraction, uGrain: grain },
    frag: `
uniform vec3 uC0, uC1, uC2, uC3, uBase; uniform float uReeds, uRefr, uGrain;
vec3 behind(vec2 q, float t){                                   // the blurred scene behind the glass
  vec2 m = (uMouse - .5) * vec2(uRes.x / uRes.y, 1.);
  vec2 p0 = vec2(sin(t * .7) * .55, cos(t * .5) * .28);
  vec2 p1 = vec2(cos(t * .6 + 2.) * .65, sin(t * .8 + 1.) * .3);
  vec2 p2 = vec2(sin(t * .4 + 4.) * .5, sin(t * .55 + 3.) * .35);
  vec2 p3 = mix(vec2(cos(t * .3 + 1.) * .3, cos(t * .7) * .2), m, uHover);
  float w0 = exp(-dot(q - p0, q - p0) * 4.5), w1 = exp(-dot(q - p1, q - p1) * 5.);
  float w2 = exp(-dot(q - p2, q - p2) * 4.), w3 = exp(-dot(q - p3, q - p3) * 9.);
  return (uBase * .3 + uC0 * w0 + uC1 * w1 + uC2 * w2 + uC3 * w3 * 1.2) / (.3 + w0 + w1 + w2 + w3);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y, t = uTime * .22;
  float u = fract(uv.x * uReeds * min(asp, 2.) / 1.6) * 2. - 1.;  // -1..1 across one reed
  float lens = u * (.55 + .45 * u * u);                          // bends more near the reed edges
  vec2 q = (uv - .5) * vec2(asp, 1.);
  float off = -lens * uRefr;
  vec3 col = vec3(behind(q + vec2(off * 1.08, 0.), t).r,          // a touch of chromatic split
                  behind(q + vec2(off, 0.), t).g,
                  behind(q + vec2(off * .92, 0.), t).b);
  col *= .86 + .14 * (1. - u * u);                               // each reed is rounded
  col += .07 * smoothstep(.55, 1., -u) + .05 * pow(max(0., 1. - abs(u + .35)), 12.);   // highlight on the lit side
  col -= .06 * smoothstep(.8, 1., u);                            // the groove between reeds
  float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime * 3.) * 61., vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - .5) * uGrain;
  gl_FragColor = vec4(col, 1.);
}` });
}
