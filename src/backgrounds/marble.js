/* Marble — polished stone whose veins swirl very slowly, with threads of
   gold that catch a moving light. The cursor stirs the stone around it.

   marble(el, { stone: "#EEEAE3", vein: "#3A3A40", gold: "#C9A35B", scale: 1.4 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function marble(el, { stone = "#EEEAE3", vein = "#3A3A40", gold = "#C9A35B", scale = 1.4, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uStone: stone, uVein: vein, uGold: gold, uScale: scale },
    frag: `
uniform vec3 uStone, uVein, uGold; uniform float uScale;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y) * uScale;
  float t = uTime * .025;
  // swirl around the cursor
  vec2 m = vec2(uMouse.x * asp, uMouse.y) * uScale, d = p - m;
  float a = uHover * 1.4 * exp(-dot(d, d) * 2.2 / (uScale * uScale));
  p = m + mat2(cos(a), -sin(a), sin(a), cos(a)) * d;
  // broad warped clouding, then veins as thin lines through the warped field
  vec2 q = vec2(fbm(vec3(p * .55, t)), fbm(vec3(p * .55 + vec2(5.2, 1.3), t)));
  float f = fbm(vec3(p * .8 + q * 1.6, t * 1.3));
  float main = abs(sin((p.x * 1.1 + p.y * .55) * 1.7 + f * 3.6 + q.y * 1.5));
  float soft = abs(sin((p.y * 1.4 - p.x * .5) * 2.6 + f * 5. + q.x * 3.));
  float goldLine = abs(sin((p.x * .55 - p.y * .9) * 2.2 + q.y * 4.5 + f * 2.));
  vec3 col = mix(uStone, uStone * .88, smoothstep(-.45, .65, f));
  col = mix(col, uVein, (1. - smoothstep(0., .32, main)) * .12);           // haze around the main vein
  col = mix(col, uVein, (1. - smoothstep(.0, .045, main)) * .8);
  col = mix(col, uVein, (1. - smoothstep(0., .03, soft)) * .3);
  float g = 1. - smoothstep(.0, .022, goldLine);
  float glint = .55 + .45 * sin(p.x * 2.5 - p.y * 2. + uTime * .9);    // light sliding along the gold
  col = mix(col, uGold * (.8 + glint * .6), g * .9);
  col *= .97 + .05 * uv.y;
  gl_FragColor = vec4(col, 1.);
}` });
}
