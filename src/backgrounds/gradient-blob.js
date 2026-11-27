/* Gradient Blob — one soft organic shape, slowly breathing and shifting
   colour, with fine grain. A calm hero background. The cursor pulls it.

   gradientBlob(el, { colors: ["#EE4B2B", "#FF9A62", "#7A5CFF"], bg: "#0E0E0E", size: .32 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function gradientBlob(el, { colors = ["#EE4B2B", "#FF9A62", "#7A5CFF"], bg = "#0E0E0E", size = .32, grain = .06, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uA: colors[0], uB: colors[1] || colors[0], uC: colors[2] || colors[0], uBg: bg, uSize: size, uGrain: grain },
    frag: `
uniform vec3 uA, uB, uC, uBg; uniform float uSize, uGrain;
${NOISE}
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  float t = uTime * .18;
  vec2 c = mix(vec2(sin(t * .7) * .04, cos(t * .5) * .03), (uMouse - .5) * vec2(uRes.x / uRes.y, 1.) * .3, uHover);
  vec2 q = p - c;
  float a = atan(q.y, q.x);
  vec2 ring = vec2(cos(a), sin(a));
  float r = uSize + snoise(vec3(ring * .9, t)) * .07 + snoise(vec3(ring * 2.1, t * 1.5)) * .025;
  float d = length(q) - r;
  float inside = smoothstep(.004, -.004, d);
  float g1 = .5 + .5 * sin(q.x * 4. + q.y * 2.5 + t * 2.);
  float g2 = .5 + .5 * cos(length(q) * 8. - t * 2.5);
  vec3 col = mix(mix(uA, uB, g1), uC, g2 * .55);
  col *= .8 + .35 * smoothstep(.0, -.25, d) ;                        // lit centre
  col += .18 * smoothstep(-.03, 0., d);                              // rim light
  vec3 halo = mix(uA, uC, .5) * exp(-max(d, 0.) * 7.) * .5;
  vec3 res = mix(uBg + halo, col, inside);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime * 7.) * 97., vec2(12.9898, 78.233))) * 43758.5453);
  res += (n - .5) * uGrain;
  gl_FragColor = vec4(res, 1.);
}` });
}
