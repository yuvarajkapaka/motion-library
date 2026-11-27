/* Liquid Gradient — a slow, silky field of colour that folds into itself
   (domain-warped noise). The cursor gently pulls the folds toward it.

   import { liquidGradient } from "./src/backgrounds/liquid-gradient.js";
   const bg = liquidGradient(document.querySelector(".hero"), {
     colors: ["#0E0E0E", "#EE4B2B", "#F4C7B8", "#2A0A06"], speed: 0.6 });
   bg.destroy();                                                            */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function liquidGradient(el, { colors = ["#0B0B10", "#EE4B2B", "#F6D5C8", "#2B0B07"], speed = .6, scale = .55, grain = .05 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uA: colors[0], uB: colors[1], uC: colors[2], uD: colors[3], uScale: scale, uGrain: grain },
    frag: `
uniform vec3 uA, uB, uC, uD; uniform float uScale, uGrain;
${NOISE}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y) * uScale;
  vec2 m = (uMouse - .5) * vec2(uRes.x / min(uRes.x, uRes.y), uRes.y / min(uRes.x, uRes.y)) * uScale;
  float t = uTime * .05;
  p += (m - p) * .12 * uHover * exp(-length(p - m) * 1.6);   // pull toward the cursor
  // two rounds of domain warping give the "liquid" folds
  vec2 q = vec2(fbm(vec3(p, t)), fbm(vec3(p + 5.2, t))) * .8;
  vec2 r = vec2(fbm(vec3(p + 2.0 * q + vec2(1.7, 9.2), t * 1.3)), fbm(vec3(p + 2.0 * q + vec2(8.3, 2.8), t * 1.3)));
  float f = fbm(vec3(p + 1.6 * r, t * .7));
  vec3 col = mix(uA, uB, smoothstep(-.35, .55, f));
  col = mix(col, uD, smoothstep(.2, 1.1, length(q)));
  col = mix(col, uC, smoothstep(.55, 1.15, r.x + f * .6) * .85);
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * uGrain;          // film grain
  col *= 1. - .35 * pow(length(uv - .5) * 1.25, 2.);                     // soft vignette
  gl_FragColor = vec4(col, 1.);
}` });
}
