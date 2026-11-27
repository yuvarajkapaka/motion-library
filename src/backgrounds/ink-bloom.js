/* Ink Bloom — drops of ink falling into water on paper-white: each one
   blooms outward in feathery tendrils, then slowly fades as another lands
   somewhere else. Hover to drop ink where your cursor is.

   inkBloom(el, { paper: "#F2EEE6", ink: "#1B1F3B", accent: "#EE4B2B", cycle: 9 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function inkBloom(el, { paper = "#F2EEE6", ink = "#1B1F3B", accent = "#EE4B2B", cycle = 9, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uPaper: paper, uInk: ink, uInk2: accent, uCycle: cycle },
    frag: `
uniform vec3 uPaper, uInk, uInk2; uniform float uCycle;
${NOISE}
float h1(float n){ return fract(sin(n * 91.7) * 43758.5453); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  float asp = uRes.x / uRes.y;
  float ink = 0., red = 0.;
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    float T = uTime / uCycle + fk / 5., cyc = floor(T), age = fract(T);
    vec2 c = (vec2(h1(cyc * 7.1 + fk * 13.), h1(cyc * 3.7 + fk * 29.)) - .5) * vec2(asp * .8, .75);
    if (k == 0) c = mix(c, (uMouse - .5) * vec2(asp, 1.), uHover);
    vec2 d = p - c;
    float warp = fbm(vec3(d * 3. + fk * 5., uTime * .04 + fk)) * (.04 + age * .22);
    float rad = .04 + sqrt(age) * .36;
    float dist = length(d) + warp;
    float body = smoothstep(rad, rad * .3, dist);
    float feather = smoothstep(.1, .6, fbm(vec3(d * 7. + fk, uTime * .06 + fk))) * smoothstep(rad * 1.3, rad * .55, dist);
    float a = (body * .75 + feather * .55) * smoothstep(0., .05, age) * (1. - smoothstep(.5, 1., age));
    a *= .6 + .4 * fbm(vec3(d * 14., fk * 3.));
    ink += a;
    if (k == 2) red += a;
  }
  ink = 1. - exp(-ink * 1.5);
  vec3 inkCol = mix(uInk, uInk2, clamp(red * 1.4, 0., 1.));
  vec3 col = mix(uPaper, inkCol, ink * .92);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col *= .975 + .05 * grain;                                     // paper tooth
  gl_FragColor = vec4(col, 1.);
}` });
}
