/* Truchet — a grid of quarter-circle tiles that join into endless winding
   paths. Tiles turn a quarter at their own moments, so the maze keeps
   re-routing itself; a colour wave washes across it. Tiles under the
   cursor spin.

   truchet(el, { bg: "#0E0E0E", line: "#F2F0EB", accent: "#EE4B2B", tiles: 9, width: .08 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function truchet(el, { bg = "#0E0E0E", line = "#3B3B3B", accent = "#EE4B2B", tiles = 9, width = .08, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uBg: bg, uLine: line, uAccent: accent, uTiles: tiles, uW: width },
    frag: `
uniform vec3 uBg, uLine, uAccent; uniform float uTiles, uW;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 drift = vec2(uTime * .12, uTime * .05);
  vec2 p = gl_FragCoord.xy / uRes.y * uTiles + drift;
  vec2 mp = uMouse * uRes / uRes.y * uTiles + drift;
  vec2 id = floor(p), f = fract(p) - .5;
  float h = hash(id);
  vec2 dm = id + .5 - mp;
  float near = uHover * exp(-dot(dm, dm) * .12);
  // each tile rests, then turns a quarter; a slow diagonal sets the rhythm
  float clock = uTime * .22 + h * 4. + (id.x + id.y) * .06 + near * 2.;
  float turn = floor(clock) + smoothstep(.72, 1., fract(clock));
  float a = (turn + step(.5, h)) * 1.5707963;
  f = mat2(cos(a), -sin(a), sin(a), cos(a)) * f;
  float d = min(abs(length(f - .5) - .5), abs(length(f + .5) - .5));
  float px = uTiles / uRes.y;
  float stroke = 1. - smoothstep(uW - px, uW + px, d);
  float wave = .5 + .5 * sin((id.x - id.y) * .32 - uTime * 1.1);
  vec3 lc = mix(uLine, uAccent, clamp(smoothstep(.7, 1., wave) + near, 0., 1.));
  vec3 col = uBg + lc * exp(-d * 16.) * .18;
  col = mix(col, lc, stroke);
  gl_FragColor = vec4(col, 1.);
}` });
}
