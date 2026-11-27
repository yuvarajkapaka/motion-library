/* Plasma Globe — electric tendrils crackle from a glowing core to the inside
   of a glass sphere, wandering and forking. Hover and two arcs reach for
   your cursor, lighting the glass where they touch.

   plasmaGlobe(el, { arc: "#B78CFF", core: "#FF5AA8", glass: "#8FA8FF", size: .36 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function plasmaGlobe(el, { arc = "#B78CFF", core = "#FF5AA8", glass = "#8FA8FF", bg = "#05040A", size = .36, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.5,
    uniforms: { uArc: arc, uCore: core, uGlass: glass, uBg: bg, uR: size },
    frag: `
uniform vec3 uArc, uCore, uGlass, uBg; uniform float uR;
${NOISE}
float wrapA(float a){ return atan(sin(a), cos(a)); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  float r = length(p), a = atan(p.y, p.x), t = uTime, R = uR;
  vec2 m = (uMouse - .5) * vec2(uRes.x / uRes.y, 1.);
  float am = atan(m.y, m.x);
  float inside = smoothstep(R + .003, R - .003, r);
  vec3 col = uBg + uArc * .06 * inside * (1. - r / R);
  float arcs = 0.;
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float base = fi * .698 + snoise(vec2(fi * 3.1, t * .12)) * 1.6;
    if (i < 2) base += wrapA(am - base) * uHover;                 // two arcs reach for the cursor
    float wig = snoise(vec2(r * 7. + fi * 11., t * 1.8 + fi)) * .45 + snoise(vec2(r * 19. + fi * 5., t * 4.)) * .14;
    float th = base + wig * r * 1.3;
    float d = abs(wrapA(a - th)) * r;
    float reach = R * (i < 2 ? mix(.85, 1., uHover) : .8 + .2 * (.5 + .5 * snoise(vec2(fi * 7., t * .6))));
    float on = smoothstep(reach, reach * .9, r) * smoothstep(.015, .05, r);
    float w = .0022 + .006 * r;
    arcs += on * (w / (d + w) * .3 + exp(-d * 900.) * .7);
  }
  col += uArc * arcs + vec3(1.) * smoothstep(.9, 2.2, arcs) * .5;
  col += uCore * exp(-r * 20.) * 1.5 + vec3(1.) * exp(-r * 70.);              // the electrode
  vec2 touch = vec2(cos(am), sin(am)) * R;
  col += mix(uArc, vec3(1.), .4) * uHover * (exp(-length(p - touch) * 45.) * 1.2 + exp(-length(p - touch) * 12.) * .25);
  col += uGlass * (exp(-abs(r - R) * 220.) * .55 + exp(-abs(r - R) * 26.) * .08);   // the glass
  col += vec3(1.) * .07 * inside * smoothstep(.04, 0., abs(length(p - vec2(-.07, .08) * R / .36) - R * .78)) * smoothstep(0., .5, p.y - p.x * .4);
  col = 1. - exp(-col * 1.3);
  gl_FragColor = vec4(col, 1.);
}` });
}
