/* Sunburst — retro rays turning slowly around a glowing sun, with an
   optional spiral twist and a little print grain. The cursor moves the
   centre.

   sunburst(el, { colors: ["#EE4B2B", "#D63A1C"], glow: "#FFD27A", rays: 24, twist: 0 })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function sunburst(el, { colors = ["#EE4B2B", "#D2381B"], glow = "#FFD27A", rays = 24, twist = 0, grain = .05, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uA: colors[0], uB: colors[1], uGlow: glow, uRays: rays, uTwist: twist, uGrain: grain },
    frag: `
uniform vec3 uA, uB, uGlow; uniform float uRays, uTwist, uGrain;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 c = vec2(.5) + (uMouse - .5) * .35;
  vec2 p = (gl_FragCoord.xy - c * uRes) / uRes.y;
  float r = length(p), a = atan(p.y, p.x);
  float k = a / 6.2831853 * uRays + uTime * .35 + r * uTwist * 4.;
  float s = sin(k * 6.2831853);
  float aa = uRays / max(r * uRes.y, 1.) * 1.5;      // wider blend near the centre, where rays get thin
  vec3 col = mix(uA, uB, smoothstep(-aa, aa, s));
  float pulse = .92 + .08 * sin(uTime * 1.6);
  col = mix(col, uGlow, clamp(exp(-r * 4.) * .9 * pulse, 0., 1.));
  col = mix(col, uGlow * 1.08, 1. - smoothstep(.06, .075, r * (2. - pulse)));   // the sun itself
  col *= 1. - smoothstep(.35, 1.3, r) * .4;
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * uGrain;
  gl_FragColor = vec4(col, 1.);
}` });
}
