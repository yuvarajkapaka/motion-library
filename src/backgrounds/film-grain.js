/* Film Grain & Light Leak — moving grain plus warm light leaks drifting in
   from the edges, like a 16mm print. Best laid OVER a section as a texture:
   it is transparent where there is no leak.

   const fx = filmGrain(el, { grain: .09, leak: "#FF6A3D", leakStrength: .5 });
   // el gets a canvas on top; put it in an absolutely positioned overlay with
   // pointer-events: none and mix-blend-mode: screen (or normal).            */
import { shaderCanvas } from "../core/shader-canvas.js";

export function filmGrain(el, { grain = .09, leak = "#FF6A3D", leak2 = "#FFD08A", leakStrength = .55, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1,
    uniforms: { uGrain: grain, uLeak: leak, uLeak2: leak2, uLS: leakStrength },
    frag: `
uniform float uGrain, uLS; uniform vec3 uLeak, uLeak2;
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float frame = floor(uTime * 24.);                                    // grain at 24 fps, like film
  float n = hash(vec3(gl_FragCoord.xy, frame)) - .5;
  float t = uTime * .15;
  vec2 c1 = vec2(-.1 + .15 * sin(t), .8 + .2 * cos(t * .7));
  vec2 c2 = vec2(1.1 + .1 * cos(t * .8), .2 + .25 * sin(t * .5));
  float l1 = exp(-distance(uv, c1) * 3.2), l2 = exp(-distance(uv, c2) * 3.8);
  float flicker = .85 + .15 * hash(vec3(frame, 3., 7.));
  vec3 leakCol = (uLeak * l1 + uLeak2 * l2) * uLS * flicker;
  float a = clamp(max(l1, l2) * uLS * flicker + abs(n) * uGrain * 2.2, 0., 1.);
  gl_FragColor = vec4(leakCol + n * uGrain, a);
}` });
}
