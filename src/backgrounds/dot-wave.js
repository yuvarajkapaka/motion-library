/* Dot Wave — a halftone grid whose dots swell and shrink as waves pass
   through it; the cursor sends out ripples.

   dotWave(el, { dot: "#FFFFFF", bg: "#0E0E0E", accent: "#EE4B2B", gap: 18 })
   gap = distance between dot centres in CSS pixels.                        */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function dotWave(el, { dot = "#F2F0EB", bg = "#0E0E0E", accent = "#EE4B2B", gap = 18, speed = 1 } = {}) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  return shaderCanvas(el, {
    speed, dpr: 2, adaptive: false,   // pixel-sized pattern: keep it exact
    uniforms: { uDot: dot, uBg: bg, uAccent: accent, uGap: gap * dpr },
    frag: `
uniform vec3 uDot, uBg, uAccent; uniform float uGap;
${NOISE}
void main(){
  vec2 cell = floor(gl_FragCoord.xy / uGap);
  vec2 center = (cell + .5) * uGap;
  vec2 uv = center / uRes;
  float aspect = uRes.x / uRes.y;
  float wave = snoise(vec3(uv * vec2(aspect, 1.) * 2.2, uTime * .18)) * .5 + .5;
  float d = distance(center, uMouse * uRes) / min(uRes.x, uRes.y);
  float ripple = uHover * (.5 + .5 * sin(d * 40. - uTime * 6.)) * exp(-d * 5.);
  float radius = clamp(wave * .75 + ripple * .6, .06, 1.) * .46 * uGap;
  float a = 1. - smoothstep(radius - 1., radius + 1., distance(gl_FragCoord.xy, center));
  vec3 c = mix(uDot, uAccent, smoothstep(.55, .95, wave + ripple * .6));
  gl_FragColor = vec4(mix(uBg, c, a), 1.);
}` });
}
