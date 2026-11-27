/* Caustics — the shifting web of light on the floor of a pool.
   The cursor bends the water above it.

   caustics(el, { water: "#06303A", light: "#B8FFF4" })                    */
import { shaderCanvas } from "../core/shader-canvas.js";

export function caustics(el, { water = "#05303B", deep = "#021317", light = "#C4FFF6", speed = 1, scale = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uWater: water, uDeep: deep, uLight: light, uScale: scale },
    frag: `
uniform vec3 uWater, uDeep, uLight; uniform float uScale;
// Iterated warp ("tileable water caustic" technique): light concentrates where the lines converge.
float caustic(vec2 uv, float t){
  vec2 p = mod(uv * 6.28318, 6.28318) - 250.;
  vec2 i = p; float c = 1., inten = .005;
  for (int n = 0; n < 5; n++) {
    float tn = t * (1. - 3.5 / float(n + 1));
    i = p + vec2(cos(tn - i.x) + sin(tn + i.y), sin(tn - i.y) + cos(tn + i.x));
    c += 1. / length(vec2(p.x / (sin(i.x + tn) / inten), p.y / (cos(i.y + tn) / inten)));
  }
  c /= 5.; c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.);
}
void main(){
  vec2 uv = gl_FragCoord.xy / min(uRes.x, uRes.y) * .45 * uScale;
  vec2 m = uMouse * uRes / min(uRes.x, uRes.y) * .45 * uScale;
  uv += (uv - m) * .08 * uHover * exp(-length(uv - m) * 9.);          // lens over the cursor
  float t = uTime * .5 + 23.;
  float c = caustic(uv, t);
  vec2 sc = gl_FragCoord.xy / uRes;
  vec3 col = mix(uDeep, uWater, sc.y);
  col += uLight * clamp(c, 0., 1.2) * .9;
  gl_FragColor = vec4(col, 1.);
}` });
}
