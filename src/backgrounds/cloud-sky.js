/* Cloud Sky — soft clouds drifting across a bright sky, lit from the sun
   side with silver edges and blue-grey undersides. Calm and friendly. The
   cursor adds a little parallax.

   cloudSky(el, { top: "#3D7EDB", horizon: "#BFD9F2", cloud: "#FFFFFF", shade: "#8DA2BE", cover: .66 })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function cloudSky(el, { top = "#3D7EDB", horizon = "#BFD9F2", cloud = "#FFFFFF", shade = "#8DA2BE", sun = "#FFF4D6", cover = .66, speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1,
    uniforms: { uTop: top, uHor: horizon, uCloud: cloud, uShade: shade, uSun: sun, uCover: cover },
    frag: `
uniform vec3 uTop, uHor, uCloud, uShade, uSun; uniform float uCover;
${NOISE}
float dens(vec2 q, float t){ return fbm(vec3(q, t)) * .8 + fbm(vec3(q * 2.7 + 4., t * 1.4)) * .3; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  vec3 sky = mix(uHor, uTop, smoothstep(0., 1., uv.y));
  vec2 sunP = vec2(.38, .3);
  float sd = length(p - sunP);
  sky += uSun * (exp(-sd * 5.) * .35 + exp(-sd * 40.) * .7);
  float t = uTime * .02;
  vec2 q = p * vec2(1.3, 2.) + (uMouse - .5) * uHover * .08 + vec2(t * 1.5, 0.);
  float d = dens(q, t * .3);
  float c = smoothstep(.42 - uCover * .55, .78 - uCover * .4, d);
  float lit = dens(q + normalize(sunP - p) * .08, t * .3);     // denser toward the sun = shadowed
  vec3 cl = mix(uShade, uCloud, clamp(.62 + (d - lit) * 4., 0., 1.));
  cl += uSun * .35 * (1. - c) * exp(-sd * 2.);                  // silver lining near the sun
  vec3 col = mix(sky, cl, c);
  gl_FragColor = vec4(col, 1.);
}` });
}
