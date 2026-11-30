/* Lightning Storm — heavy clouds rolling under a night sky, with rain. Now
   and then a jagged bolt forks down and lights the clouds from inside,
   flickering as it fades. Hover and the bolts strike at the cursor.

   lightning(el, { sky: "#0A0E1F", cloud: "#2A3152", bolt: "#CFE0FF", every: 2.6, rain: 1 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function lightning(el, { sky = "#0A0E1F", cloud = "#2A3152", bolt = "#CFE0FF", every = 2.6, rain = 1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    stillTime: every + .05,                                                // reduced motion: one still frame, caught mid-strike
    uniforms: { uSky: sky, uCloud: cloud, uBolt: bolt, uEvery: every, uRain: rain },
    frag: `
uniform vec3 uSky, uCloud, uBolt; uniform float uEvery, uRain;
${NOISE}
float h11(float n){ return fract(sin(n * 127.1) * 43758.5453); }
// Horizontal distance from p to a jagged bolt that starts at the top and wanders down.
float boltDist(vec2 p, float x0, float k, float yEnd){
  float y = p.y;
  float x = x0 + snoise(vec3(y * 3.5, k, 0.)) * .09 + snoise(vec3(y * 11., k, 1.)) * .028 + snoise(vec3(y * 30., k, 2.)) * .009;
  return abs(p.x - x) + step(y, yEnd) * 9.;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y; vec2 p = vec2(uv.x * asp, uv.y);
  float t = uTime;
  // which strike, and how long since it hit
  // Each strike's dice come from low-discrepancy sequences, not sin() hashes, so every GPU agrees on them.
  float k = floor(t / uEvery), lt = t - k * uEvery;
  float on = step(.25, fract(k * .618034 + .1));
  float x0 = mix(.15, .85, fract(k * .754878 + .62)) * asp; x0 = mix(x0, uMouse.x * asp, uHover);
  float yEnd = mix(-.1, .35, fract(k * .569840 + .3)); yEnd = mix(yEnd, uMouse.y - .02, uHover);
  float flash = on * exp(-lt * 5.) * (.55 + .45 * step(.45, fract(lt * 11.))) + on * exp(-max(lt - .18, 0.) * 9.) * step(.18, lt) * .6;
  // clouds
  float c = fbm(vec3(p * 1.4 + vec2(t * .03, 0.), t * .04)) * .5 + .5;
  float c2 = fbm(vec3(p * 3.6 - vec2(t * .05, 0.), t * .07 + 4.)) * .5 + .5;
  float cloud = smoothstep(.3, .85, c * .75 + c2 * .35 + uv.y * .3 - .1);
  vec3 col = mix(uSky * (.55 + uv.y * .7), uCloud * (.7 + c2 * .5), cloud);
  // the bolt and one fork
  float d = boltDist(p, x0, k, yEnd);
  float yF = mix(.45, .75, fract(k * .414214 + .2)), dir = fract(k * .324718 + .1) < .5 ? -1. : 1.;
  vec2 pf = p; pf.x -= (yF - p.y) * .55 * dir * step(p.y, yF);
  float dF = boltDist(pf, x0, k + 40., max(yEnd, yF - .3)) + step(yF, p.y) * 9.;
  float core = exp(-d * d * 60000.) + exp(-dF * dF * 90000.) * .7;
  float glow = .0025 / (d + .0025) + .0012 / (dF + .0012) * .6;
  col += uBolt * (core * 1.6 + glow * .35) * flash;
  // the clouds light up from inside around the strike
  float near = exp(-abs(p.x - x0) * 1.6);
  col += uBolt * flash * (cloud * .7 + .12) * near * smoothstep(.0, .9, uv.y + .3);
  col += uBolt * flash * .05;
  // rain: thin slanted streaks
  vec2 r = vec2(p.x * 90. + p.y * 18., p.y * 2.2 + t * 7.);
  float lane = floor(r.x), rh = h11(lane);
  float streak = smoothstep(.0, .06, fract(r.y + rh * 13.)) * smoothstep(.22, .06, fract(r.y + rh * 13.)) * step(.55, rh);
  col += vec3(.65, .72, .9) * streak * .07 * uRain * (1. + flash * 3.);
  col *= 1. - .3 * length(uv - .5);
  gl_FragColor = vec4(col, 1.);
}` });
}
