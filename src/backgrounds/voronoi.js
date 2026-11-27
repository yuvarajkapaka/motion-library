/* Voronoi — a field of drifting cells, like frosted glass tiles or cracked
   glaze, with bright seams. Cells near the cursor light up.

   voronoi(el, { base: "#121212", edge: "#EE4B2B", cell: "#1E1E1E", size: 6 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function voronoi(el, { base = "#101012", cell = "#1C1C20", edge = "#EE4B2B", glow = "#FFB199", size = 6, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 2,
    uniforms: { uBase: base, uCell: cell, uEdge: edge, uGlow: glow, uSize: size },
    frag: `
uniform vec3 uBase, uCell, uEdge, uGlow; uniform float uSize;
vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
void main(){
  float s = min(uRes.x, uRes.y);
  vec2 p = gl_FragCoord.xy / s * uSize;
  vec2 mp = uMouse * uRes / s * uSize;
  vec2 g = floor(p), f = fract(p);
  float d1 = 8., d2 = 8.; vec2 nearest = vec2(0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 r = h2(g + o);
    r = .5 + .42 * sin(uTime * .5 + 6.2831 * r);                       // each seed drifts on its own orbit
    vec2 d = o + r - f; float dd = dot(d, d);
    if (dd < d1) { d2 = d1; d1 = dd; nearest = g + o + r; } else if (dd < d2) d2 = dd;
  }
  float seam = 1. - smoothstep(.0, .06, sqrt(d2) - sqrt(d1));
  float near = uHover * exp(-length(nearest - mp) * 1.1);
  float shade = .55 + .45 * h2(nearest).x;
  vec3 col = mix(uBase, uCell, shade);
  col = mix(col, uGlow * .35 + uCell, near * .6);
  col = mix(col, uEdge, seam * (.55 + near * .45));
  gl_FragColor = vec4(col, 1.);
}` });
}
