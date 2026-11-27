/* Infinite Tunnel — flying forever down a ringed tube; rings rush past and
   the walls twist slowly. The cursor shifts the vanishing point.

   tunnel(el, { ring: "#EE4B2B", wall: "#16080A", glow: "#FFB199", rings: 10 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function tunnel(el, { ring = "#EE4B2B", wall = "#140608", glow = "#FFB199", rings = 10, segments = 16, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uRing: ring, uWall: wall, uGlow: glow, uRings: rings, uSeg: segments },
    frag: `
uniform vec3 uRing, uWall, uGlow; uniform float uRings, uSeg;
void main(){
  vec2 c = mix(vec2(.5), uMouse, .3 * uHover);
  vec2 p = (gl_FragCoord.xy / uRes - c) * vec2(uRes.x / uRes.y, 1.);
  float r = length(p), a = atan(p.y, p.x);
  float depth = .3 / max(r, .001);                                // distance down the tube
  float z = depth + uTime * .9;
  float twist = a / 6.28318 + depth * .04 + uTime * .02;
  float ringLine = smoothstep(.43, .5, abs(fract(z * uRings * .1) - .5));      // thin line at each ring edge
  float segLine = smoothstep(.46, .5, abs(fract(twist * uSeg) - .5));
  float fog = exp(-depth * .35);                                  // far = dark
  vec3 col = uWall * (.5 + .5 * fog);
  col = mix(col, uRing, max(ringLine, segLine * .55) * fog);
  col += uGlow * .5 * exp(-r * 9.);                               // light at the end
  gl_FragColor = vec4(col, 1.);
}` });
}
