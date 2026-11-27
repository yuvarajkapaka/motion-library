/* Topography — a living contour map: thin elevation lines drift as the terrain
   breathes, every fifth line drawn brighter. The cursor raises a hill under it.

   topography(el, { line: "#EE4B2B", bg: "#0E0E0E", density: 14 })          */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function topography(el, { line = "#EE4B2B", bg = "#0E0E0E", accent = "#FFFFFF", density = 14, speed = 1, thickness = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 2,
    uniforms: { uLine: line, uBg: bg, uAccent: accent, uDensity: density, uThick: thickness },
    frag: `
uniform vec3 uLine, uBg, uAccent; uniform float uDensity, uThick;
${NOISE}
float height(vec2 p, vec2 m, float t){
  return fbm(vec3(p * 1.4, t)) * .9 + uHover * .35 * exp(-dot(p - m, p - m) * 9.);
}
void main(){
  float s = min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / s;
  vec2 m = (uMouse - .5) * uRes / s;
  float t = uTime * .05;
  float h = height(p, m, t);
  // line width without derivatives: how fast the height changes per pixel
  float hx = height(p + vec2(1. / s, 0.), m, t), hy = height(p + vec2(0., 1. / s), m, t);
  float w = length(vec2(hx - h, hy - h)) * uDensity + .0015;
  float v = h * uDensity;
  float minor = 1. - smoothstep(0., w * 1.3 * uThick, min(fract(v), 1. - fract(v)));
  float v5 = v / 5.;
  float major = 1. - smoothstep(0., w * .5 * uThick, min(fract(v5), 1. - fract(v5)));
  vec3 col = mix(uBg, uLine, minor * .6);
  col = mix(col, uAccent, major * .55);
  gl_FragColor = vec4(col, 1.);
}` });
}
