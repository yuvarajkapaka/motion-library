/* Hex Pulse — a honeycomb of cells; slow waves of light roll across it and
   single cells flicker on at random. Cells under the cursor glow and cool
   off as it moves on.

   hexPulse(el, { bg: "#0B0B0E", line: "#2A2A33", accent: "#EE4B2B", size: 9 })
   size = how many cells fit the height.                                    */
import { shaderCanvas } from "../core/shader-canvas.js";

export function hexPulse(el, { bg = "#0B0B0E", line = "#2A2A33", accent = "#EE4B2B", size = 9, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.5,
    uniforms: { uBg: bg, uLine: line, uAcc: accent, uSize: size },
    frag: `
uniform vec3 uBg, uLine, uAcc; uniform float uSize;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hexDist(vec2 p){ p = abs(p); return max(dot(p, vec2(.5, .8660254)), p.x); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes.y * uSize;
  const vec2 R = vec2(1., 1.7320508);
  vec2 a = mod(uv, R) - R * .5, b = mod(uv - R * .5, R) - R * .5;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;                 // position inside the nearest hexagon
  vec2 id = uv - g;                                        // that hexagon's centre
  float e = .5 - hexDist(g);                               // 0 on the edge, .5 at the centre
  float px = uSize / uRes.y;
  vec2 ctr = uRes / uRes.y * uSize * .5;
  float wave = .5 + .5 * sin(length(id - ctr) * .55 - uTime * 1.6 + sin(id.x * .3 + uTime * .4) * 1.5);
  float h = hash(floor(id / R * 2. + .5));                  // hash a whole-number key: float noise in id would stripe the cell
  float spark = smoothstep(.97, 1., fract(h * 13. + uTime * (.05 + h * .08)));
  vec2 m = uMouse * uRes / uRes.y * uSize;
  float near = uHover * exp(-dot(id - m, id - m) * .35);
  float lit = clamp(pow(wave, 6.) * .55 + spark * .9 + near, 0., 1.);
  float fill = smoothstep(0., px * 1.5, e - .06);          // a seam between cells
  vec3 cell = mix(uBg * 1.25 + .015, uAcc, lit);
  vec3 col = mix(uLine * (1. + lit * 1.2), cell, fill);
  col += uAcc * lit * .25 * (1. - fill);                    // lit cells glow into their seams
  col *= 1. - .3 * smoothstep(.5, 1.25, length(gl_FragCoord.xy / uRes - .5) * 1.4);
  gl_FragColor = vec4(col, 1.);
}` });
}
