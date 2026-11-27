/* Aurora — curtains of light that ripple across a night sky, with faint stars.
   The cursor brightens the curtain it is near.

   aurora(el, { colors: ["#3CFFB0", "#7A5CFF"], sky: "#04060D", stars: true })  */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function aurora(el, { colors = ["#3CFFB0", "#7A5CFF"], sky = "#04060D", speed = 1, stars = true, intensity = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uC1: colors[0], uC2: colors[1], uSky: sky, uStars: stars ? 1 : 0, uI: intensity },
    frag: `
uniform vec3 uC1, uC2, uSky; uniform float uStars, uI;
${NOISE}
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime * .12;
  vec3 col = uSky * (1. + uv.y * .6);
  // three curtains at different heights and speeds
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float x = p.x * (1.2 + fi * .35) + t * (1. + fi * .4);
    float wave = snoise(vec2(x * .8, fi * 7.3 + t * .5)) * .18 + snoise(vec2(x * 2.4, fi * 3.1 - t)) * .05;
    float base = .58 + fi * .09 + wave;
    float d = uv.y - base;
    float band = exp(-abs(d) * (14. - fi * 3.)) * smoothstep(-.35, .02, d);   // sharp lower edge, soft fade upward
    float streaks = .55 + .45 * snoise(vec2(x * 9., uv.y * 1.5 - t * 2.));      // vertical rays
    float near = 1. + uHover * .8 * exp(-abs(uv.x - uMouse.x) * 6.);
    vec3 c = mix(uC1, uC2, smoothstep(.0, .25, d + .05) + fi * .25);
    col += c * band * streaks * (.55 - fi * .12) * near * uI;
  }
  if (uStars > .5) {
    vec2 g = floor(gl_FragCoord.xy / 2.5);
    float s = step(.9975, hash(g)) * (.5 + .5 * sin(uTime * 2. + hash(g + 3.) * 20.));
    col += s * smoothstep(.3, 1., uv.y) * .8;
  }
  gl_FragColor = vec4(col, 1.);
}` });
}
