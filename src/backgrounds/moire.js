/* Moiré — two sets of fine rings drifting over each other; where they cross,
   large ghostly patterns appear and melt, like op-art. The cursor holds
   one centre.

   moire(el, { ink: "#F2F0EB", paper: "#0E0E0E", freq: 110 })              */
import { shaderCanvas } from "../core/shader-canvas.js";

export function moire(el, { ink = "#F2F0EB", paper = "#0E0E0E", accent = "#EE4B2B", freq = 150, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 2, adaptive: false,   // pixel-sized pattern: keep it exact
    uniforms: { uInk: ink, uPaper: paper, uAcc: accent, uFreq: freq },
    frag: `
uniform vec3 uInk, uPaper, uAcc; uniform float uFreq;
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  float t = uTime * .22;
  vec2 c1 = vec2(sin(t) * .2, cos(t * .8) * .13);
  vec2 c2 = mix(vec2(-sin(t * .7) * .22, sin(t * 1.1) * .15), (uMouse - .5) * vec2(uRes.x / uRes.y, 1.), uHover);
  float a = smoothstep(-.2, .2, sin(length(p - c1) * uFreq));
  float b = smoothstep(-.2, .2, sin(length(p - c2) * uFreq));
  float x = a + b - 2. * a * b;                                     // XOR: the interference
  float glow = smoothstep(.9, 0., length(p - c2)) * .35;
  vec3 col = mix(uPaper, mix(uInk, uAcc, glow), x * .55);
  gl_FragColor = vec4(col, 1.);
}` });
}
