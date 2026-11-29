/* Sand Dunes — rows of desert dunes rolling past under a warm sky. Each
   crest splits a sunlit face from a shadowed one, near dunes carry wind
   ripples, and far ones fade into haze. The cursor adds parallax.

   dunes(el, { skyTop: "#6F8FB8", horizon: "#F6C99A", light: "#F2B27A", shade: "#9A4E35" })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function dunes(el, { skyTop = "#6F8FB8", horizon = "#F6C99A", light = "#F2B27A", shade = "#9A4E35", sun = "#FFF1D6", speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uTop: skyTop, uHor: horizon, uLight: light, uShade: shade, uSun: sun },
    frag: `
uniform vec3 uTop, uHor, uLight, uShade, uSun;
${NOISE}
float ridge(float x, float s){ float n = 1. - abs(snoise(vec2(x, s))); float m = 1. - abs(snoise(vec2(x * 2.1 + 3., s + 9.))); return n * n * .75 + m * m * .25; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  vec3 col = mix(uHor, uTop, pow(smoothstep(.35, 1., uv.y), .8));
  vec2 sp = vec2(.72 * asp, .74);
  float sd = length(vec2(uv.x * asp, uv.y) - sp);
  col += uSun * (1. - smoothstep(.05, .06, sd) + exp(-sd * 6.) * .35);
  for (int i = 0; i < 6; i++) {
    float fi = float(i), depth = fi / 5.;                         // 0 far, 1 near
    float par = (uMouse.x - .5) * (.05 + depth * .25);
    float x = uv.x * asp * (1.6 - depth * .9) + uTime * (.006 + depth * .03) + par + fi * 13.7;
    float h = .62 - depth * .42 + ridge(x * .9, fi * 4.1) * (.05 + depth * .13);
    if (uv.y < h) {
      float below = h - uv.y;
      // the slip face: sample the slope a little downwind as we go down, so light and shadow meet on a slanted line
      float xs = x + below * 1.6, e = .004;
      float slope = ridge((xs + e) * .9, fi * 4.1) - ridge((xs - e) * .9, fi * 4.1);
      float lit = smoothstep(-.0025, .0025, slope);
      lit = mix(lit, .55, smoothstep(.02, .16, below));                // far below the crest the faces blur together
      vec3 c = mix(uShade, uLight, lit * .85 + .15);
      c *= 1. - smoothstep(0., .5, below) * .2;
      float rip = sin(below * (90. + depth * 260.) + snoise(vec2(x * 4., fi)) * 4.);
      c *= 1. + rip * .035 * depth;                                   // wind ripples on near dunes
      float haze = (1. - depth) * .7;
      col = mix(c, uHor, haze);
    }
  }
  gl_FragColor = vec4(col, 1.);
}` });
}
