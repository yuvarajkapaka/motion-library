/* Gradient Mesh — big soft blobs of colour drifting and blending, like a
   polished product-site hero. Calm, bright, never busy. The cursor nudges
   the nearest blob.

   gradientMesh(el, { colors: ["#FF5E3A", "#FFB199", "#7A5CFF", "#00C2FF"], bg: "#0E0E14" })  */
import { shaderCanvas } from "../core/shader-canvas.js";

export function gradientMesh(el, { colors = ["#EE4B2B", "#FFB199", "#7A5CFF", "#00C2FF"], bg = "#0E0E14", speed = 1, softness = 1, grain = .04 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1,
    uniforms: { uC0: colors[0], uC1: colors[1], uC2: colors[2], uC3: colors[3 % colors.length], uBg: bg, uSoft: softness, uGrain: grain },
    frag: `
uniform vec3 uC0, uC1, uC2, uC3, uBg; uniform float uSoft, uGrain;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 orbit(float i, float t){ return vec2(.5 + .32 * sin(t * (.21 + i * .07) + i * 2.1), .5 + .28 * cos(t * (.17 + i * .05) + i * 1.3)); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 a = vec2(uRes.x / uRes.y, 1.);
  float t = uTime;
  vec3 col = uBg, acc = vec3(0.); float wsum = 0.;
  vec3 cs[4]; cs[0] = uC0; cs[1] = uC1; cs[2] = uC2; cs[3] = uC3;
  for (int i = 0; i < 4; i++) {
    vec2 c = orbit(float(i), t);
    c += (uMouse - c) * .25 * uHover * step(float(i), .5);            // first blob leans to the cursor
    float d = length((uv - c) * a);
    float w = exp(-d * d / (.11 * uSoft));
    acc += cs[i] * w; wsum += w;
  }
  col = mix(uBg, acc / max(wsum, 1e-3), clamp(wsum, 0., 1.));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * uGrain;
  gl_FragColor = vec4(col, 1.);
}` });
}
