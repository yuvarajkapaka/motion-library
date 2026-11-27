/* Nebula — slow-churning clouds of interstellar gas with glowing cores,
   dark dust lanes and a twinkling starfield. The cursor shifts the view
   slightly, with near stars moving more than the gas (parallax).

   nebula(el, { colors: ["#4A2BC2", "#E8406A", "#FFC39A"], bg: "#04040A" })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function nebula(el, { colors = ["#4A2BC2", "#E8406A", "#FFC39A"], bg = "#04040A", density = 1, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1,
    uniforms: { uA: colors[0], uB: colors[1] || colors[0], uC: colors[2] || colors[1] || colors[0], uBg: bg, uD: density },
    frag: `
uniform vec3 uA, uB, uC, uBg; uniform float uD;
${NOISE}
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 stars(vec2 p, float s, float th){
  vec2 g = p * s, id = floor(g), f = fract(g) - .5;
  float h = hash(id);
  vec2 o = vec2(hash(id + 3.1), hash(id + 5.7)) - .5;
  float tw = .55 + .45 * sin(uTime * (1. + h * 3.) + h * 40.);
  return smoothstep(.1, 0., length(f - o * .7)) * step(th, h) * tw * mix(vec3(.75, .82, 1.), vec3(1., .88, .75), hash(id + 9.));
}
void main(){
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  vec2 par = (uMouse - .5) * uHover;
  float t = uTime * .018;
  vec2 q = p * .75 + par * .05;
  vec2 w1 = vec2(fbm(q + vec2(t, 0.)), fbm(q + vec2(5.2, 1.3) - t));
  vec2 w2 = vec2(fbm(q + 1.1 * w1 + vec2(1.7, 9.2) + t * .5), fbm(q + 1.1 * w1 + vec2(8.3, 2.8)));
  float f = fbm(q + 1.3 * w2);
  float dens = smoothstep(-.1, .85, f) * uD;
  vec3 gas = mix(uA, uB, clamp(length(w1) * 1.3, 0., 1.));
  gas = mix(gas, uC, clamp(w2.y * .9 + .2, 0., 1.) * .55);
  float cloud = smoothstep(-.45, .8, fbm(q * .55 + w1 * .4 + 11.));   // broad, soft glow
  vec3 col = mix(uA, uB, smoothstep(-.3, .5, w1.x)) * cloud * cloud * .85;
  col += gas * dens * dens * .5 * (.4 + .6 * cloud);
  float lanes = smoothstep(.1, .6, fbm(q * 1.6 - w1 + 3.));
  col *= 1. - lanes * .6;                                        // dark dust lanes
  col += uC * pow(max(f, 0.), 2.5) * 1.3 * (1. - lanes * .5);   // bright cores
  vec3 s = stars(p + par * .02, 55., .9) * .8 + stars(p + par * .045 + 7., 22., .955) * 1.3;
  col = uBg + col + s * (1. - min(dens, 1.) * .6);
  col = 1. - exp(-col * 1.3);
  gl_FragColor = vec4(col, 1.);
}` });
}
