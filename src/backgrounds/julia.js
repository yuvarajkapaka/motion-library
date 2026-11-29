/* Julia Set — a fractal that keeps changing shape: its seed wanders along the
   edge of the Mandelbrot set, so spirals, sea-horse tails and lightning
   branches grow and melt into each other while colour flows out through the
   bands. The cursor nudges the seed.

   julia(el, { colors: ["#0B0614", "#EE4B2B", "#FFD27A"], zoom: 1 })        */
import { shaderCanvas } from "../core/shader-canvas.js";

export function julia(el, { colors = ["#0B0614", "#EE4B2B", "#FFD27A"], zoom = 1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uA: colors[0], uB: colors[1], uC: colors[2], uZoom: zoom },
    frag: `
uniform vec3 uA, uB, uC; uniform float uZoom;
void main(){
  vec2 q = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  vec2 p = q * 2.6 / uZoom;
  float r = uTime * .015; p = mat2(cos(r), -sin(r), sin(r), cos(r)) * p;
  float a = uTime * .11;
  vec2 c = vec2(-.745 + .055 * cos(a * 1.3), .16 + .07 * sin(a));         // a loop along the set's edge
  c += (uMouse - .5) * .09 * uHover;
  vec2 z = p; float n = 0., m2 = 0.;
  for (int i = 0; i < 110; i++) {
    z = vec2(z.x * z.x - z.y * z.y, 2. * z.x * z.y) + c;
    m2 = dot(z, z); if (m2 > 64.) break; n += 1.;
  }
  vec3 col = uA;
  if (n < 109.) {
    float sn = n - log2(log2(m2)) + 4.;                                   // smooth iteration count
    float v = sqrt(clamp(sn / 110., 0., 1.));
    float band = .5 + .5 * cos(6.2831853 * (v * 2.2 - uTime * .05));
    col = mix(uA, mix(uB, uC, band), smoothstep(.04, .55, v));
    col += uC * pow(v, 6.) * .6;                                           // a hot rim right at the edge
  }
  col *= 1. - .3 * smoothstep(.5, 1.3, length(q));
  gl_FragColor = vec4(col, 1.);
}` });
}
