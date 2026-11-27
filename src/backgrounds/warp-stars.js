/* Warp Stars — a starfield streaming toward you; stars stretch into streaks
   as they pass. Steer the vanishing point with the cursor.

   warpStars(el, { color: "#FFFFFF", tint: "#EE4B2B", bg: "#04040A", speed: 1 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function warpStars(el, { color = "#FFFFFF", tint = "#FF8A6B", bg = "#04040A", speed = 1, density = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uCol: color, uTint: tint, uBg: bg, uDensity: density },
    frag: `
uniform vec3 uCol, uTint, uBg; uniform float uDensity;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main(){
  vec2 c = mix(vec2(.5), uMouse, .35 * uHover);                          // vanishing point
  vec2 p = (gl_FragCoord.xy / uRes - c) * vec2(uRes.x / uRes.y, 1.);
  float ang = atan(p.y, p.x), rad = length(p);
  vec3 col = uBg;
  // stars live on rays (angle buckets); each ray has a few stars at different depths
  float rays = 320. * uDensity;
  float a = ang / 6.28318 * rays;
  float id = floor(a), fa = fract(a) - .5;
  for (int k = 0; k < 4; k++) {
    float fk = float(k);
    float seed = h(vec2(id, fk));
    float z = fract(seed + uTime * (.08 + .05 * seed));                // depth 0 (far) .. 1 (near)
    float r = pow(z, 2.2) * 1.4;                                       // perspective: near stars spread out fast
    float len = .002 + z * z * .09;                                    // near stars streak
    float along = smoothstep(len, 0., abs(rad - r)) * step(rad, r + .001);
    float across = smoothstep(.5, 0., abs(fa) * (1. + 9. * (1. - z)));
    float b = along * across * smoothstep(0., .1, z) * step(.2, seed);
    col += mix(uCol, uTint, seed * seed) * b * 2.;
  }
  col += uTint * .06 * exp(-rad * 4.);                                 // faint glow at the centre
  gl_FragColor = vec4(col, 1.);
}` });
}
