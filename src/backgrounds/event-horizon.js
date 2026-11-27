/* Event Horizon — a black hole with a blazing accretion disk. The far side
   of the disk is bent up over the top by gravity, a thin photon ring hugs
   the shadow, the near side glows brighter where it rushes toward you, and
   the stars behind are lensed. The cursor changes the viewing angle.

   eventHorizon(el, { hot: "#FFF1D6", warm: "#FF8A3D", cool: "#B3261E", size: .1 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function eventHorizon(el, { hot = "#FFF1D6", warm = "#FF8A3D", cool = "#B3261E", bg = "#030306", size = .1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.5,
    uniforms: { uHot: hot, uWarm: warm, uCool: cool, uBg: bg, uR: size },
    frag: `
uniform vec3 uHot, uWarm, uCool, uBg; uniform float uR;
${NOISE}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 stars(vec2 p){
  vec3 c = vec3(0.);
  for (int l = 0; l < 2; l++) {
    float s = l == 0 ? 34. : 80.;
    vec2 g = p * s, id = floor(g), f = fract(g) - .5;
    float h = hash(id + float(l) * 17.);
    vec2 o = vec2(hash(id + 3.1), hash(id + 5.7)) - .5;
    c += smoothstep(.09, 0., length(f - o * .7)) * step(.88, h) * mix(vec3(.7, .8, 1.), vec3(1., .85, .7), hash(id + 9.)) * (.35 + .65 * hash(id + 2.));
  }
  return c;
}
float disk(float r, float a, float rIn, float rOut){
  float spin = a + uTime * .9 * pow(rIn / r, 1.5);              // inner rings orbit faster
  float n = fbm(vec3(cos(spin) * 2.4, sin(spin) * 2.4, r * 11.));
  float streak = .5 + .5 * sin(r * 90. + n * 6.);
  float body = smoothstep(rIn, rIn * 1.08, r) * smoothstep(rOut, rIn * 1.6, r);
  return body * (.45 + .55 * n + .25 * streak) * pow(rIn / r, 1.2);
}
vec3 heat(float r, float rIn){ float k = clamp(pow(rIn / r, 1.4), 0., 1.);
  return mix(uCool, mix(uWarm, uHot, smoothstep(.55, 1., k)), smoothstep(.15, .6, k)); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  p.x += (uMouse.x - .5) * .04 * uHover;
  float R = uR, rr = length(p), a = atan(p.y, p.x);
  float tilt = clamp(.2 + (uMouse.y - .5) * .3 * uHover, .07, .42);
  float rIn = R * 2., rOut = R * 5.6;
  // stars, pulled toward the hole
  vec2 lp = p * (1. - R * R * 2.4 / max(rr * rr, R * R));
  vec3 col = uBg + stars(lp + vec2(uTime * .002, 0.)) * smoothstep(R * 1.1, R * 2., rr);
  // far side of the disk, lensed into a halo around the shadow (big above, thin below)
  float lr = mix(rIn, rOut, clamp((rr - R * 1.12) / (R * (p.y > 0. ? 1.9 : .9)), 0., 1.));
  float halo = disk(lr, -a, rIn, rOut) * smoothstep(R * 1.08, R * 1.2, rr) * (p.y > 0. ? 1. : .5);
  col += heat(lr, rIn) * halo * 1.6;
  // shadow and photon ring
  col *= smoothstep(R * .97, R * 1.04, rr);
  col += uHot * exp(-abs(rr - R * 1.07) * 240.) * .9 + uWarm * exp(-abs(rr - R * 1.07) * 40.) * .25;
  // near side of the disk, seen at an angle; brighter on the side moving toward us
  vec2 q = vec2(p.x, p.y / tilt);
  float r = length(q), aq = atan(q.y, q.x);
  float front = max(step(p.y, 0.), smoothstep(R * .97, R * 1.04, rr));
  float dop = 1.1 - .75 * cos(aq);
  col += heat(r, rIn) * disk(r, aq, rIn, rOut) * dop * front * 1.7;
  col += uWarm * .05 * exp(-rr * 4.) * smoothstep(R, R * 1.4, rr);
  col = 1. - exp(-col * 1.2);
  gl_FragColor = vec4(col, 1.);
}` });
}
