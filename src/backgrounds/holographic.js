/* Holographic Foil — iridescent film that shifts through the spectrum as it
   ripples, like a holographic sticker tilting in the light. The cursor is
   the light source.

   holographic(el, { intensity: 1, dark: "#0B0B12" })                     */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function holographic(el, { dark = "#0B0B12", intensity = 1, scale = 1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uDark: dark, uI: intensity, uScale: scale },
    frag: `
uniform vec3 uDark; uniform float uI, uScale;
${NOISE}
vec3 spectrum(float x){ return .5 + .5 * cos(6.28318 * (x + vec3(0., .33, .67))); }   // smooth rainbow
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y) * uScale;
  float t = uTime * .08;
  float h = fbm(vec3(p * 1.3, t)) * .8 + snoise(vec3(p * 4., t * 2.)) * .12;      // crinkled foil height
  vec2 light = mix(vec2(.3, .7), uMouse, uHover);
  float facing = dot(normalize(vec3(p - (light - .5) * 1.4, 1.2)), normalize(vec3(h, h * .6, 1.)));
  float phase = h * 1.4 + facing * 1.1 + length(p) * .3 + t;
  vec3 film = mix(spectrum(phase), vec3(.92, .9, 1.), .38);                      // pastel, like real foil
  film = mix(film, vec3(1.), pow(max(facing, 0.), 18.) * .6);                       // specular glint
  float lum = .55 + .45 * smoothstep(-.4, .6, h);
  vec3 col = mix(uDark, film * lum, .62 * uI);
  col *= 1. - .3 * pow(length(uv - .5) * 1.3, 2.);
  gl_FragColor = vec4(col, 1.);
}` });
}
