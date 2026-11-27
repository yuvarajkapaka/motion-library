/* Misty Peaks — layer after layer of mountain ridges at dawn, each fading
   into valley mist, drifting slowly past like a view from a train. The
   cursor gives the layers parallax.

   mistyPeaks(el, { skyTop: "#5E6E9E", horizon: "#F4C7A5", far: "#A7A6C4", near: "#262238", mist: "#EBD5CF" })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function mistyPeaks(el, { skyTop = "#5E6E9E", horizon = "#F4C7A5", sun = "#FFE0B8", far = "#A7A6C4", near = "#262238", mist = "#EBD5CF", speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.5,
    uniforms: { uTop: skyTop, uHor: horizon, uSun: sun, uFar: far, uNear: near, uMist: mist },
    frag: `
uniform vec3 uTop, uHor, uSun, uFar, uNear, uMist;
${NOISE}
float ridge(float x, float seed){                                 // sharp-crested ridgeline
  float v = 0., a = .5, f = 1.;
  for (int i = 0; i < 5; i++) { v += a * (1. - abs(snoise(vec2(x * f, seed)))); f *= 2.1; a *= .48; }
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y, x = uv.x * asp;
  vec3 col = mix(uHor, uTop, smoothstep(.3, 1., uv.y));
  float sd = length(vec2(x, uv.y) - vec2(.64 * asp, .6));
  col += uSun * exp(-sd * 4.5) * .4;
  col = mix(col, vec3(1., .97, .9), smoothstep(.052, .046, sd));
  float t = uTime * .012, mx = (uMouse.x - .5) * uHover;
  for (int i = 0; i < 6; i++) {
    float k = float(i) / 5.;                                     // 0 = farthest, 1 = nearest
    float h = (.64 - k * .44) + (ridge(x * (.6 + k * .9) + t * (.4 + k * 2.) + mx * (.04 + k * .3) + float(i) * 7.3, float(i) * 3.1) - .55) * (.15 + k * .11);
    if (uv.y < h) {
      vec3 lc = mix(uFar, uNear, pow(k, .75));
      float depth = clamp((h - uv.y) / .3, 0., 1.);
      col = mix(lc, uMist, depth * (.6 - k * .4));               // each ridge sinks into mist at its foot
      col = mix(col, uSun, (1. - k) * .12 * smoothstep(.02, 0., h - uv.y));   // sunlit crest on far ridges
    }
  }
  float drift = smoothstep(.0, .7, fbm(vec2(x * 1.6 + uTime * .02, uv.y * 7.)));
  col = mix(col, uMist, .16 * drift * smoothstep(.55, .15, uv.y));
  gl_FragColor = vec4(col, 1.);
}` });
}
