/* Spiral Galaxy — a turning spiral galaxy seen at an angle: a golden core,
   blue arms studded with pink star-forming knots, dark dust lanes along
   each arm, and a starfield behind. The cursor changes the viewing angle.

   spiralGalaxy(el, { core: "#FFE3B0", arms: "#9CC4FF", knots: "#FF6FA0", armCount: 2 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function spiralGalaxy(el, { core = "#FFE3B0", arms = "#9CC4FF", knots = "#FF6FA0", bg = "#03030A", armCount = 2, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uCore: core, uArm: arms, uKnot: knots, uBg: bg, uArms: armCount },
    frag: `
uniform vec3 uCore, uArm, uKnot, uBg; uniform float uArms;
${NOISE}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float stars(vec2 p){
  vec2 g = p * 70., id = floor(g), f = fract(g) - .5;
  float h = hash(id);
  return smoothstep(.1, 0., length(f - (vec2(hash(id + 3.1), hash(id + 5.7)) - .5) * .7)) * step(.9, h) * (.4 + .6 * hash(id + 2.));
}
void main(){
  vec2 s = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  float tilt = clamp(.42 + (uMouse.y - .5) * .45 * uHover, .18, .95);
  float c0 = cos(.4), s0 = sin(.4);
  vec2 p = mat2(c0, -s0, s0, c0) * s;
  vec2 q = vec2(p.x, p.y / tilt);
  float rt = uTime * .035 + (uMouse.x - .5) * .5 * uHover;
  q = mat2(cos(rt), -sin(rt), sin(rt), cos(rt)) * q;              // the whole disk turns
  float r = length(q), a = atan(q.y, q.x);
  float phase = uArms * (a - log(r + .001) * 2.3);
  float arm = pow(.5 + .5 * cos(phase), 2.6);
  float n = fbm(vec3(q * 6., 1.)), n2 = fbm(vec3(q * 15. + 3., 2.));
  float disk = exp(-r * 4.2);
  vec3 col = uBg + stars(s * 1.3) * (1. - min(disk * 4., 1.));
  col += uArm * arm * disk * (.65 + .55 * n) * 1.9;
  col += uArm * disk * .18;
  col += uCore * (exp(-r * 13.) * 2.2 + exp(-r * 4.5) * .3);
  float dust = pow(.5 + .5 * cos(phase - .75), 7.) * smoothstep(.04, .16, r) * exp(-r * 2.6) * (.55 + .45 * n2);
  col *= 1. - dust * .8;                                          // dust lanes hug the inside of each arm
  vec2 g = q * 34., id = floor(g), f = fract(g) - .5;
  col += uKnot * smoothstep(.28, 0., length(f)) * step(.9, hash(id)) * arm * disk * 3.2;
  col += vec3(1.) * pow(max(n2, 0.), 5.) * arm * disk * 2.2;
  col = 1. - exp(-col * 1.25);
  gl_FragColor = vec4(col, 1.);
}` });
}
