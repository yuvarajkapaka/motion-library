/* Lava — a slow river of magma under a cooling crust. Plates of dark rock
   drift and crack, and the seams between them glow orange to white-hot.
   The cursor heats the crust near it.

   lava(el, { crust: "#160A07", hot: "#FF4A12", core: "#FFE08A", scale: 2.4 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function lava(el, { crust = "#160A07", hot = "#FF4A12", core = "#FFE08A", scale = 2.4, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uCrust: crust, uHot: hot, uCore: core, uScale: scale },
    frag: `
uniform vec3 uCrust, uHot, uCore; uniform float uScale;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y) * uScale;
  float t = uTime * .06;
  // the flow: noise bent by noise, drifting slowly across
  vec2 q = vec2(fbm(vec3(p * .7, t)), fbm(vec3(p * .7 + 3.1, t)));
  vec2 r = p + q * 1.3 + vec2(t * 1.5, t * .6);
  float n = snoise(vec3(r * 1.3, t * .8)), n2 = snoise(vec3(r * 2.9 + 7., t));
  float seam = pow(1. - abs(n), 9.) + pow(1. - abs(n2), 14.) * .5;   // cracks between plates
  float heat = fbm(vec3(r * .5 - 2., t * 1.4)) * .5 + .5;              // where the crust runs thin
  vec2 d = (uv - uMouse) * vec2(asp, 1.);
  float near = uHover * exp(-dot(d, d) * 14.);
  float glow = seam * (.45 + heat * 1.1) + near * (.3 + seam * 1.6) + smoothstep(.62, .95, heat) * .35;
  float rock = snoise(vec3(r * 5., 1.)) * .5 + .5;
  vec3 col = uCrust * (.55 + rock * .7) + uHot * .06 * heat;
  col = mix(col, uHot, clamp(glow, 0., 1.));
  col += uCore * pow(clamp(glow, 0., 1.4), 3.) * .7;
  col *= 1. - .35 * length(uv - .5);
  gl_FragColor = vec4(col, 1.);
}` });
}
