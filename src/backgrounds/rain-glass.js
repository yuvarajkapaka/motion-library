/* Rain on Glass — a rainy window at night: city lights blur into bokeh
   behind fogged glass, raindrops cling and gather, and bigger drops slide
   down leaving clear trails. Move the cursor to wipe the fog away.

   rainGlass(el, { fog: "#9AA3B5", lights: ["#FF8A3D", "#FF3D5A", "#35D6F0"] })   */
import { shaderCanvas } from "../core/shader-canvas.js";

export function rainGlass(el, { fog = "#9AA3B5", lights = ["#FF8A3D", "#FF3D5A", "#35D6F0"], speed = 1 } = {}) {
  const L = i => lights[i % lights.length];
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uFog: fog, uL0: L(0), uL1: L(1), uL2: L(2) },
    frag: `
uniform vec3 uFog, uL0, uL1, uL2;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 bokeh(vec2 uv){                                              // the out-of-focus city behind the glass
  float asp = uRes.x / uRes.y;
  vec3 c = mix(vec3(.02, .025, .06), vec3(.09, .05, .15), uv.y);
  c += uL0 * .1 * exp(-pow((uv.y - .28) * 4.5, 2.));
  for (int l = 0; l < 3; l++) {
    float fl = float(l), s = 5. + fl * 4.;
    vec2 g = uv * vec2(s * asp, s) + fl * 11.3, id = floor(g), f = fract(g) - .5;
    float h = hash(id + fl * 7.);
    if (h > .5) {
      vec2 o = (vec2(hash(id + 1.3), hash(id + 2.7)) - .5) * .6;
      float r = .16 + .2 * hash(id + 4.1);
      float k = hash(id + 5.);
      vec3 lc = k < .45 ? uL0 : k < .8 ? uL1 : uL2;
      c += lc * smoothstep(r, r * .75, length(f - o)) * (.42 - fl * .1) * (.75 + .25 * sin(uTime * .6 + h * 20.));
    }
  }
  return c;
}
vec3 still(vec2 uv, float s, float t){                            // drops that cling, grow and evaporate
  float asp = uRes.x / uRes.y;
  vec2 g = uv * vec2(s * asp, s), id = floor(g), f = fract(g) - .5;
  float h = hash(id);
  vec2 o = (vec2(hash(id + .7), hash(id + 1.9)) - .5) * .6;
  float life = fract(t * .04 + h);
  float r = (.12 + .16 * hash(id + 3.)) * smoothstep(0., .15, life) * smoothstep(1., .75, life);
  vec2 d = f - o;
  float m = smoothstep(r, r * .7, length(d)) * step(.45, h);
  return vec3(d / max(r, .001) * m, m);
}
vec3 slide(vec2 uv, float t, out float trail){                    // big drops running down, leaving a trail
  float asp = uRes.x / uRes.y;
  vec2 g = vec2(uv.x * asp * 6., uv.y * 1.5), id = floor(g), f = fract(g) - .5;
  float h = hash(id);
  float y = .45 - fract(t * (.18 + .2 * h) + h) * .9;
  float x = (h - .5) * .5 + sin(t * 1.7 + h * 30. + y * 9.) * .05;
  vec2 d = vec2((f.x - x) / 6., (f.y - y) / 1.5);                  // to square units
  float r = .02 + .012 * hash(id + 2.);
  vec2 dd = d * vec2(1., d.y < 0. ? .8 : 1.25);                   // teardrop
  float on = step(.35, h);
  float m = smoothstep(r, r * .75, length(dd)) * on;
  float above = d.y > 0. ? smoothstep(.22, 0., d.y) : 0.;
  trail = above * smoothstep(r * .8, r * .2, abs(d.x)) * on;
  vec2 sub = vec2(d.x * 90., fract(d.y * 45.) - .5);
  float bead = smoothstep(.32, .2, length(sub)) * trail * step(.5, hash(id + floor(d.y * 45.)));
  return vec3(dd / r * m + sub * .02 * bead, max(m, bead));
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float t = uTime, trail;
  vec3 a = still(uv, 22., t), b = still(uv + 3.7, 40., t * 1.3);
  vec3 c = slide(uv, t, trail);
  vec2 n = a.xy + b.xy * .6 + c.xy * 1.3;
  float m = clamp(a.z + b.z + c.z, 0., 1.);
  float wipe = uHover * smoothstep(.17, .05, length((uv - uMouse) * vec2(uRes.x / uRes.y, 1.)));
  float clear = clamp(m + trail * .75 + wipe, 0., 1.);
  vec3 foggy = mix(bokeh(uv), uFog, .2) * .8;
  vec3 sharp = bokeh(uv - n * .06) * 1.15;
  vec3 col = mix(foggy, sharp, clear);
  col += m * pow(clamp(dot(normalize(vec3(n, .7)), normalize(vec3(-.4, .6, .7))), 0., 1.), 24.) * .3;   // glint
  col -= m * smoothstep(.7, 1., length(n)) * .06;                                                        // dark rim
  gl_FragColor = vec4(col, 1.);
}` });
}
