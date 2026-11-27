/* Glass Blobs — glossy 3D drops of liquid glass that drift, merge and split,
   lit by studio softboxes, with a thin-film sheen on their rims. A drop
   follows the cursor and melts into the others.

   glassBlobs(el, { tint: "#FF5A36", glow: "#8A7CFF", bg: "#0A0A0F" })       */
import { shaderCanvas } from "../core/shader-canvas.js";

export function glassBlobs(el, { tint = "#FF5A36", glow = "#8A7CFF", bg = "#0A0A0F", speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uTint: tint, uGlow: glow, uBg: bg },
    frag: `
uniform vec3 uTint, uGlow, uBg;
vec3 M;                                                          // cursor, in scene space
float smin(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float map(vec3 p){
  float t = uTime * .32;
  float d = length(p - vec3(sin(t * .9) * .8, cos(t * .7) * .3 - .05, sin(t * .5) * .3)) - .48;
  d = smin(d, length(p - vec3(cos(t * .6 + 1.) * .95, sin(t * .8) * .55, cos(t * .9) * .35)) - .4, .45);
  d = smin(d, length(p - vec3(sin(t * .45 + 2.) * .55, sin(t * .65 + 1.) * .45, cos(t * .4) * .2)) - .34, .45);
  d = smin(d, length(p - vec3(cos(t * .35 + 4.) * 1.15, cos(t * .55 + 2.) * .35, .1)) - .28, .45);
  d = smin(d, length(p - M) - .27 + (1. - uHover) * 3., .5);     // the cursor drop (pushed far away when idle)
  return d;
}
vec3 nrm(vec3 p){ vec2 e = vec2(.0015, 0.);
  return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); }
vec3 env(vec3 d){                                                // a little photo studio to reflect
  vec3 c = mix(uBg * .6, uBg * 2.5 + .05, smoothstep(-.6, 1., d.y));
  c += vec3(1.) * smoothstep(.6, .95, d.y) * 1.6;                // overhead softbox
  c += uGlow * smoothstep(.25, .85, d.x) * 1.5;                  // coloured light, right
  c += uTint * smoothstep(.25, .85, -d.x) * 1.4;                 // warm light, left
  c += uTint * .35 * smoothstep(.2, .9, -d.y);                   // warm bounce from below
  c += vec3(.9, .9, 1.) * exp(-abs(d.y - .05) * 14.) * .45;      // a bright horizon strip
  c += mix(uTint, uGlow, smoothstep(-.12, .12, d.x + d.y * .3)) * 1.1 * smoothstep(-.2, -1., d.z) * (.6 + .4 * d.y);   // coloured backlight seen through the glass
  return c;
}
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  M = vec3((uMouse - .5) * vec2(uRes.x / uRes.y, 1.) * 1.76, .4);
  vec3 ro = vec3(0., 0., 3.4), rd = normalize(vec3(p, -1.7));
  vec3 col = uBg + uTint * .11 * exp(-length(p + vec2(.25, .1)) * 2.4) + uGlow * .08 * exp(-length(p - vec2(.35, .2)) * 2.6);
  float t = 0.; bool hit = false;
  for (int i = 0; i < 80; i++) { float d = map(ro + rd * t); if (d < .001) { hit = true; break; } t += d; if (t > 7.) break; }
  if (hit) {
    vec3 pos = ro + rd * t, n = nrm(pos);
    float fres = pow(1. - max(dot(n, -rd), 0.), 3.);
    vec3 refl = env(reflect(rd, n));
    vec3 refr = env(refract(rd, n, .72));
    vec3 film = .5 + .5 * cos(6.2832 * (fres * 1.4 + vec3(0., .33, .67)));   // soap-film sheen
    vec3 body = refr * .5 + mix(uTint, uGlow, .5 + .5 * n.x) * .12 * (1. - fres);   // tinted glass, lit from within
    col = mix(body, refl, .1 + .9 * fres);
    col += film * fres * .45;
    col += pow(max(dot(reflect(rd, n), normalize(vec3(-.35, .85, .45))), 0.), 70.) * 1.4;   // hot specular
  }
  col = 1. - exp(-col * 1.25);
  col *= 1. - .22 * dot(p, p);
  gl_FragColor = vec4(col, 1.);
}` });
}
