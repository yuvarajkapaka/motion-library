/* Neon Waves — a ribbon of glowing lines flowing across the screen, twisting
   as it goes, colours shading from one end to the other. Where lines cross
   they burn brighter. The ribbon leans toward the cursor.

   neonWaves(el, { colors: ["#FF4D2E", "#8B6CFF"], lines: 18, amplitude: 1 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function neonWaves(el, { colors = ["#FF4D2E", "#8B6CFF"], bg = "#08080C", lines = 18, amplitude = 1, speed = 1, dpr = 2 } = {}) {
  return shaderCanvas(el, {
    speed, dpr,
    uniforms: { uA: colors[0], uB: colors[1] || colors[0], uBg: bg, uLines: Math.min(28, lines), uAmp: amplitude },
    frag: `
uniform vec3 uA, uB, uBg; uniform float uLines, uAmp;
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y, px = 1. / uRes.y;
  float x = uv.x, y = uv.y - .5, t = uTime * .32;
  float env = .25 + .75 * pow(sin(x * 3.1416), .8);                 // the ribbon pinches at the edges
  float pull = uHover * exp(-pow((x - uMouse.x) * asp * 2.4, 2.)) * (uMouse.y - .5) * .55;
  vec3 acc = vec3(0.);
  for (int i = 0; i < 28; i++) {
    if (float(i) >= uLines) break;
    float f = float(i) / (uLines - 1.), k = f - .5;
    float w = .17 * sin(x * 3.1 * asp * .6 + t + k * 1.3)
            + .06 * sin(x * 6.7 * asp * .6 - t * 1.4 + k * 3.2)
            + k * .3 * sin(x * 2.2 * asp * .6 + t * .55 + 1.);           // the twist
    float yi = (w * uAmp) * env + pull;
    float d = abs(y - yi);
    float core = clamp(1. - d / (px * 1.3), 0., 1.);
    float glow = px * 7. / (d + px * 7.) * .16;
    vec3 c = mix(uA, uB, clamp(f * .55 + x * .7 - .12, 0., 1.));
    acc += c * (core * .85 + glow) * (.45 + .55 * env);
  }
  vec3 col = uBg + (1. - exp(-acc * 1.5));
  col *= 1. - .2 * pow(length(uv - .5) * 1.3, 2.);
  gl_FragColor = vec4(col, 1.);
}` });
}
