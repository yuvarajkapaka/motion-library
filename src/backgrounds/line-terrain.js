/* Line Terrain — stacked ridge lines of a landscape rolling toward you, each
   line hiding the ones behind it (like a classic pulsar plot). The cursor
   lifts the ridge nearest to it.

   lineTerrain(el, { line: "#F2F0EB", bg: "#0E0E0E", accent: "#EE4B2B", lines: 46 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function lineTerrain(el, { line = "#F2F0EB", bg = "#0E0E0E", accent = "#EE4B2B", lines = 46, height = 1, speed = 1 } = {}) {
  const n = Math.max(10, Math.min(90, lines | 0));
  return shaderCanvas(el, {
    speed, dpr: 2,
    uniforms: { uLine: line, uBg: bg, uAccent: accent, uH: height },
    frag: `
uniform vec3 uLine, uBg, uAccent; uniform float uH;
${NOISE}
float ridge(float x, float row, float t){
  float center = exp(-pow((x - .5) * 3.2, 2.));                 // peaks gather in the middle
  float n = snoise(vec2(x * 7., row * .55 - t)) * .6 + snoise(vec2(x * 16., row * .9 - t * 1.6)) * .25;
  return max(n, 0.) * center * .13 * uH;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float t = uTime * .35;
  vec3 col = uBg;
  float occl = 0.;                                               // nearer lines hide farther ones
  for (int i = 0; i < ${n}; i++) {
    float fi = float(i);
    float base = .08 + fi / ${n}.0 * .78;                        // row 0 is nearest (bottom)
    float lift = uHover * .06 * exp(-pow((uv.x - uMouse.x) * 6., 2.)) * exp(-pow((base - uMouse.y) * 9., 2.));
    float y = base + ridge(uv.x, fi, t) + lift;
    float px = 1.4 / uRes.y;
    float onLine = smoothstep(px, 0., abs(uv.y - y));
    float below = step(uv.y, y);
    if (occl < .5) {
      vec3 c = mix(uLine, uAccent, smoothstep(.02, .1, y - base));
      col = mix(col, c, onLine * (1. - fi / ${n}.0 * .55));
    }
    occl = max(occl, below);
  }
  gl_FragColor = vec4(col, 1.);
}` });
}
