/* Silk — folds of satin flowing slowly, catching a soft sheen along each
   ridge. The cursor smooths the folds nearest it.

   silk(el, { color: "#EE4B2B", shade: "#1A0503", sheen: "#FFD2C4" })       */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function silk(el, { color = "#B8321C", shade = "#140403", sheen = "#FFD2C4", speed = 1, folds = 1 } = {}) {
  return shaderCanvas(el, {
    speed,
    uniforms: { uCol: color, uShade: shade, uSheen: sheen, uFolds: folds },
    frag: `
uniform vec3 uCol, uShade, uSheen; uniform float uFolds;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  float t = uTime * .12;
  float calm = 1. - uHover * .6 * exp(-length(uv - uMouse) * 4.);
  // a height field of long diagonal folds, gently warped
  float warp = snoise(vec3(p * .9, t)) * .6 * calm;
  float h = sin((p.x * 2.2 + p.y * 1.3) * 3.2 * uFolds + warp * 3. + t * 2.) * .5
          + sin((p.x * -1.1 + p.y * 2.4) * 2.1 * uFolds + warp * 2. - t * 1.4) * .35;
  // shade from the slope: ridges catch light, valleys go dark
  float hx = sin(((p.x + .002) * 2.2 + p.y * 1.3) * 3.2 * uFolds + warp * 3. + t * 2.) * .5
           + sin(((p.x + .002) * -1.1 + p.y * 2.4) * 2.1 * uFolds + warp * 2. - t * 1.4) * .35;
  float slope = (hx - h) / .002;
  float light = clamp(.5 + slope * .08, 0., 1.);
  vec3 col = mix(uShade, uCol, smoothstep(.0, .85, light));
  col = mix(col, uSheen, pow(smoothstep(.62, 1., light), 3.) * .85);
  col *= 1. - .3 * pow(length(uv - .5) * 1.3, 2.);
  gl_FragColor = vec4(col, 1.);
}` });
}
