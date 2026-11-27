/* Soap Bubbles — bubbles drift upward, wobbling, their thin skins swirling
   with rainbow interference colours and catching a window of light. They
   edge away from the cursor.

   soapBubbles(el, { top: "#141A2E", bottom: "#06070D", count: 10 })       */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function soapBubbles(el, { top = "#141A2E", bottom = "#06070D", count = 10, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.5,
    uniforms: { uTop: top, uBot: bottom, uCount: Math.min(14, count) },
    frag: `
uniform vec3 uTop, uBot; uniform float uCount;
${NOISE}
float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  float asp = uRes.x / uRes.y;
  vec3 col = mix(uBot, uTop, gl_FragCoord.y / uRes.y);
  vec2 m = (uMouse - .5) * vec2(asp, 1.);
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    if (fi >= uCount) break;
    float h = hash(fi * 1.7 + .3), h2 = hash(fi * 3.3 + 1.);
    float R = .05 + .1 * h2;
    float y = mod(uTime * (.03 + .03 * (1. - h2)) + h * 1.6, 1.6) - .8;
    vec2 c = vec2((h - .5) * asp * .95 + sin(uTime * .4 + fi * 2.) * .06, y);
    vec2 away = c - m;
    c += normalize(away + 1e-4) * uHover * .12 * exp(-dot(away, away) * 18.);   // shy of the cursor
    vec2 d = (p - c) / R;
    float dist = length(d);
    if (dist > 1.05) continue;
    float edge = smoothstep(1., .975, dist);
    float rim = pow(dist, 5.);
    float thick = 1.3 + snoise(vec3(d * 1.4, uTime * .25 + fi)) * .6 - d.y * .35;
    vec3 film = .5 + .5 * cos(6.28318 * (thick + vec3(0., .33, .67)));
    col = mix(col, col * .85 + film * .7, rim * .8 * edge);
    col += film * .06 * edge;
    vec2 hl = d - vec2(-.38, .42);
    col += vec3(1.) * smoothstep(.24, .1, length(hl * vec2(1., 1.6))) * .5 * edge;   // window reflection
    col += vec3(1.) * smoothstep(.05, 0., abs(dist - .99)) * .18;
  }
  gl_FragColor = vec4(col, 1.);
}` });
}
