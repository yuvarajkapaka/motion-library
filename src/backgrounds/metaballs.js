/* Metaballs — soft blobs that drift, meet and merge like mercury.
   One blob follows the cursor and melts into the others.

   metaballs(el, { color: "#EE4B2B", bg: "#0E0E0E", count: 7 })            */
import { shaderCanvas } from "../core/shader-canvas.js";

export function metaballs(el, { color = "#EE4B2B", glow = "#FFB199", bg = "#0E0E0E", count = 7, speed = 1, size = 1 } = {}) {
  const n = Math.max(2, Math.min(12, count | 0));
  return shaderCanvas(el, {
    speed,
    uniforms: { uCol: color, uGlow: glow, uBg: bg, uSize: size },
    frag: `
uniform vec3 uCol, uGlow, uBg; uniform float uSize;
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  vec2 m = (uMouse - .5) * uRes / min(uRes.x, uRes.y);
  float t = uTime * .35, field = 0.;
  for (int i = 0; i < ${n}; i++) {
    float fi = float(i);
    vec2 c = vec2(sin(t * (.7 + fi * .13) + fi * 1.7) * .5, cos(t * (.6 + fi * .11) + fi * 2.3) * .26);
    float r = (.13 + .05 * sin(fi * 3.1)) * uSize;
    field += r * r / dot(p - c, p - c);
  }
  field += uHover * .02 * uSize / dot(p - m, p - m);           // the cursor blob
  float body = smoothstep(.95, 1.05, field);
  float rim = smoothstep(.6, 1., field) - body;
  float inner = smoothstep(1.4, 3.5, field);
  vec3 col = uBg + uGlow * rim * .35;
  col = mix(col, uCol, body);
  col = mix(col, uGlow, inner * .35);
  gl_FragColor = vec4(col, 1.);
}` });
}
