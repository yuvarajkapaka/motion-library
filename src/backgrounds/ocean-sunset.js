/* Ocean Sunset — an endless sea under a low sun. Waves catch the light in
   a glittering path toward you and fade into haze at the horizon. The
   cursor moves the sun across the sky.

   oceanSunset(el, { skyTop: "#1B1846", horizon: "#FF8A5B", sun: "#FFB36B", deep: "#0A1426" })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function oceanSunset(el, { skyTop = "#1B1846", horizon = "#FF8A5B", sun = "#FFB36B", deep = "#0A1426", sunHeight = .045, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.5,
    uniforms: { uTop: skyTop, uHor: horizon, uSun: sun, uDeep: deep, uSunH: sunHeight },
    frag: `
uniform vec3 uTop, uHor, uSun, uDeep; uniform float uSunH;
vec3 sky(vec3 d, vec3 sd){
  float y = max(d.y, 0.);
  vec3 c = mix(uHor, uTop, smoothstep(0., .32, y));
  float s = max(dot(d, sd), 0.);
  c += uSun * (pow(s, 12.) * .3 + pow(s, 90.) * .75);
  c += vec3(1., .94, .82) * smoothstep(.99955, .99975, s) * 5.;   // the sun's disc
  return c;
}
vec3 waveNormal(vec2 xz, float t, float amt){
  vec2 g = vec2(0.); float a = .55, f = .32;
  for (int i = 0; i < 8; i++) {
    float an = float(i) * 2.399 + .3;
    vec2 dir = vec2(cos(an), sin(an) * .6 + .4);                 // waves roll mostly toward the viewer
    g += dir * a * f * cos(dot(dir, xz) * f + t * sqrt(f) * 1.7);
    a *= .6; f *= 1.72;
  }
  return normalize(vec3(-g.x * amt, 1., -g.y * amt));
}
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  vec3 sd = normalize(vec3(mix(0., (uMouse.x - .5) * 1.1, uHover), uSunH + (uMouse.y - .5) * .08 * uHover, 1.));
  vec3 ro = vec3(0., 1.1, 0.), rd = normalize(vec3(p.x, p.y - .04, 1.5));
  vec3 col;
  if (rd.y > 0.) col = sky(rd, sd);
  else {
    float t = -ro.y / rd.y;
    vec3 pos = ro + rd * t;
    float near = exp(-t * .04);
    vec3 n = waveNormal(pos.xz, uTime, .35 + .65 * near);
    vec3 r = reflect(rd, n); r.y = abs(r.y);
    float fres = .03 + .97 * pow(1. - max(dot(n, -rd), 0.), 5.);
    vec3 water = uDeep * (.6 + .5 * max(dot(n, normalize(vec3(sd.x, .6, sd.z))), 0.));
    col = mix(water, sky(r, sd), fres * .85);
    col = mix(col, sky(normalize(vec3(rd.x, .002, rd.z)), sd), 1. - exp(-t * .012));   // haze toward the horizon
  }
  col = 1. - exp(-col * 1.15);
  col *= 1. - .18 * dot(p, p);
  gl_FragColor = vec4(col, 1.);
}` });
}
