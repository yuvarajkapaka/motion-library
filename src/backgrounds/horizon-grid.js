/* Horizon Grid — a glowing perspective grid rolling toward you under a
   gradient sky and a striped sun. Retro, but drawn with restraint.
   The cursor tilts the view.

   horizonGrid(el, { line: "#FF3D7F", sky: ["#0B0420", "#3A0B4A"], sun: "#FFB347" })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function horizonGrid(el, { line = "#FF3D7F", sky = ["#07020F", "#2E0A3D"], sun = "#FFB347", ground = "#05010A", speed = 1, showSun = true } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 2,
    uniforms: { uLine: line, uSky0: sky[0], uSky1: sky[1], uSun: sun, uGround: ground, uShowSun: showSun ? 1 : 0 },
    frag: `
uniform vec3 uLine, uSky0, uSky1, uSun, uGround; uniform float uShowSun;
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  float hz = .42 + (uMouse.y - .5) * .08 * uHover;                       // horizon height
  float tilt = (uMouse.x - .5) * .25 * uHover;
  vec3 col;
  if (uv.y > hz) {
    float k = (uv.y - hz) / (1. - hz);
    col = mix(uSky1, uSky0, k);
    if (uShowSun > .5) {
      vec2 sp = (uv - vec2(.5, hz + .16)) * vec2(aspect, 1.);
      float d = length(sp);
      float disc = smoothstep(.17, .165, d);
      float stripes = step(.0, sin((uv.y - hz) * 160.)) + step(hz + .1, uv.y);   // cut stripes near the bottom
      col = mix(col, mix(uSun, uLine, smoothstep(hz + .3, hz, uv.y)), disc * clamp(stripes, 0., 1.));
      col += uSun * .25 * exp(-d * 6.);
    }
  } else {
    // project the floor: depth grows toward the horizon
    float y = hz - uv.y;
    float z = .12 / max(y, .001);
    float x = (uv.x - .5) * aspect * z + tilt * z;
    vec2 g = vec2(x * 9., z * 5. + uTime * 1.6);
    vec2 f = abs(fract(g) - .5);
    float w = clamp(.04 + z * .05, .04, .45);                            // lines widen with distance so far rows blend instead of shimmering
    float lineAmt = max(smoothstep(.5 - w, .5, f.x), smoothstep(.5 - w, .5, f.y));
    float fade = smoothstep(0., .25, y);
    col = mix(uGround, uLine, lineAmt * fade);
    col += uLine * .25 * exp(-y * 18.);                                   // glow at the horizon
  }
  gl_FragColor = vec4(col, 1.);
}` });
}
