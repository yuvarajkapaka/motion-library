/* Light Beams — shafts of light pouring down through haze, slowly sweeping,
   with dust motes that only show where the light catches them. The cursor
   moves the light source.

   lightBeams(el, { light: "#FFD9A8", bg: "#07080C", dust: "#FFF1DC" })      */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function lightBeams(el, { light = "#FFD9A8", bg = "#07080C", dust = "#FFF1DC", intensity = 1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uLight: light, uBg: bg, uDust: dust, uI: intensity },
    frag: `
uniform vec3 uLight, uBg, uDust; uniform float uI;
${NOISE}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  float t = uTime;
  vec2 src = vec2(mix(sin(t * .11) * .28, (uMouse.x - .5) * uRes.x / uRes.y, uHover * .85), .78);
  vec2 d = p - src;
  float dist = length(d), ang = atan(d.x, -d.y);                // ang 0 = straight down
  float r1 = snoise(vec2(ang * 6.5, t * .07));
  float r2 = snoise(vec2(ang * 16. + 3., t * .11));
  float rays = pow(clamp(.55 + .5 * r1, 0., 1.), 4.) + .55 * pow(clamp(.5 + .5 * r2, 0., 1.), 6.);
  float cone = smoothstep(.85, .05, abs(ang));
  float haze = .55 + .45 * fbm(vec3(p * 2.2 + vec2(0., t * .03), t * .04));
  float I = rays * cone * exp(-dist * 1.05) * haze * uI;
  vec3 col = uBg + uLight * I * 1.5 + uLight * exp(-dist * 5.) * .4 * uI;   // beams + glow at the source
  // dust: one mote per cell, drifting; lit only inside a beam
  vec2 g = p * 24. + vec2(t * .08, t * .18);
  vec2 id = floor(g), f = fract(g) - .5;
  float h = hash(id);
  vec2 o = (vec2(hash(id + 1.3), hash(id + 7.1)) - .5) * .5 + .15 * vec2(sin(t * .6 + h * 6.), cos(t * .5 + h * 5.));
  float mote = smoothstep(.07, 0., length(f - o)) * step(.62, h) * (.5 + .5 * sin(t * 2. + h * 30.));
  col += uDust * mote * I * 3.2;
  col = 1. - exp(-col * 1.35);
  col *= 1. - .25 * dot(p, p);
  gl_FragColor = vec4(col, 1.);
}` });
}
