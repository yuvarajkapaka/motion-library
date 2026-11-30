/* Shoreline — a beach seen from above. Turquoise water deepens out to sea,
   rows of swell roll in, and each wave washes up the sand in a lace of
   foam, then slides back leaving the sand darker and wet. The cursor pulls
   the water toward it.

   shoreline(el, { sand: "#EBD3A8", shallow: "#47D6C8", deep: "#0B4F7A", foam: "#FFFFFF" })   */
import { shaderCanvas, NOISE } from "../core/shader-canvas.js";

export function shoreline(el, { sand = "#EBD3A8", shallow = "#47D6C8", deep = "#0B4F7A", foam = "#FFFFFF", speed = 1 } = {}) {
  return shaderCanvas(el, {
    speed, dpr: 1.25,
    uniforms: { uSand: sand, uShallow: shallow, uDeep: deep, uFoam: foam },
    frag: `
uniform vec3 uSand, uShallow, uDeep, uFoam;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y; vec2 p = vec2(uv.x * asp, uv.y);
  float t = uTime;
  // the coast runs across the frame, a little curved; the sea is at the top
  float coast = .42 + .07 * sin(p.x * 1.4 + .6) + .04 * snoise(vec3(p.x * 1.3, 0., 1.));
  float s = uv.y - coast;                                                  // > 0 out at sea
  // the wash: how far up the sand the water reaches right now (each wave about seven seconds)
  float cyc = t * .9 + p.x * .35 + snoise(vec3(p.x * .8, t * .05, 5.)) * .6;
  float wash = pow(.5 + .5 * sin(cyc), 1.6);
  float reach = .015 + .11 * wash + .012 * snoise(vec3(p.x * 6., t * .25, 2.));
  vec2 dm = (uv - uMouse) * vec2(asp, 1.);
  reach += uHover * .09 * exp(-dot(dm, dm) * 18.);
  float edge = s + reach;                                                  // the waterline is where edge = 0
  float water = smoothstep(-.004, .004, edge);
  // sand: grain, and darker where the last wave has just been
  float grain = snoise(vec3(p * 90., 0.)) * .5 + .5;
  vec3 sandC = uSand * (.93 + .07 * grain) * (.94 + .06 * snoise(vec3(p * 4., 3.)));
  float wet = smoothstep(-.13 - .02 * snoise(vec3(p.x * 5., 0., 7.)), -.015, s + .02) * (1. - water);
  sandC = mix(sandC, sandC * vec3(.74, .72, .7), wet);
  // water colour: see-through near the edge, then shallow turquoise, then deep blue
  float depth = clamp(s * 1.9 + .08 * snoise(vec3(p * 2.5, t * .05)), 0., 1.);
  vec3 sea = mix(uShallow, uDeep, smoothstep(.02, .85, depth));
  float clear = smoothstep(0., .1, edge);
  vec3 col = mix(sandC, mix(sandC * vec3(.82, .92, .9), sea, clear), water);
  // light rippling over the shallows
  float rip = snoise(vec3(p * vec2(14., 22.), t * .5)) * .5 + .5;
  col += uFoam * smoothstep(.78, .95, rip) * water * (1. - depth) * .14;
  // swell: crests running parallel to the coast and moving in
  float crest = sin(s * 34. + t * 1.8 + snoise(vec3(p.x * 1.8, t * .1, 3.)) * 1.8);
  col += uFoam * smoothstep(.82, 1., crest) * smoothstep(.03, .12, s) * (1. - depth) * .35 * water;
  // foam: a bright line at the waterline and a lace just behind it
  float line = exp(-abs(edge) * 140.) * (.65 + .35 * snoise(vec3(p.x * 40., t, 1.)));
  float lace = smoothstep(.5, .75, snoise(vec3(p * vec2(18., 30.) + vec2(0., t * .2), t * .25)) * .5 + .5) * exp(-max(edge, 0.) * 22.) * water;
  col = mix(col, uFoam, clamp(line * .95 + lace * .55, 0., 1.));
  col *= 1. - .18 * length(uv - .5);
  gl_FragColor = vec4(col, 1.);
}` });
}
