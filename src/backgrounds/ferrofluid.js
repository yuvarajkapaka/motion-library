/* Ferrofluid — a liquid-metal sphere rippled by layered harmonic waves.
   Waves crest in the accent colour; two studio lights glint off the surface.
   The cursor pulls the ripples toward it. Plain WebGL2, ~10 KB, no Three.js.

   import { ferrofluid } from "./src/backgrounds/ferrofluid.js";
   const orb = ferrofluid(el, { accent: "#EE4B2B", accent2: "#F4F1EC" });
   orb.setAmp(1.8);   // ripple strength, e.g. driven by scroll
   orb.destroy();
   Give the element a size; the sphere fills its height. */
const VERT = `#version 300 es
precision highp float;
in vec3 position;
uniform mat4 uModel, uView, uProj;
uniform float uTime, uAmp;
uniform vec2 uPointer;
out vec3 vNormalW; out vec3 vWorldPos; out float vDisp;

float harmonicField(vec3 p, float t) {
  float phase = t * 0.52359877;               // one loop every 12 s
  float w1 = sin(p.x * 3.8 + phase * 2.0) * cos(p.y * 3.8 - phase);
  float w2 = sin(p.z * 4.4 - phase * 2.0) * sin(p.x * 2.6 + phase);
  float w3 = cos(length(p.xy - uPointer * 0.65) * 6.0 - phase * 3.0) * 0.45;
  return (w1 * 0.5 + w2 * 0.35 + w3 * 0.25) * 0.16 * uAmp;
}
void main() {
  vec3 normal = normalize(position);
  float d = harmonicField(position, uTime);
  vDisp = d;
  float eps = 0.025, r = length(position);
  float dx = harmonicField(normalize(position + vec3(eps, 0., 0.)) * r, uTime) - d;
  float dy = harmonicField(normalize(position + vec3(0., eps, 0.)) * r, uTime) - d;
  float dz = harmonicField(normalize(position + vec3(0., 0., eps)) * r, uTime) - d;
  vec3 modNormal = normalize(normal - vec3(dx, dy, dz) / eps * 0.55);
  vec4 world = uModel * vec4(position + normal * d, 1.0);
  vWorldPos = world.xyz;
  vNormalW = normalize(mat3(uModel) * modNormal);
  gl_Position = uProj * uView * world;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vNormalW; in vec3 vWorldPos; in float vDisp;
uniform vec3 uAccent, uAccent2, uCamPos;
uniform vec2 uPointer;
out vec4 outColor;
void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 R = reflect(-V, N);
  float ndotv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 3.2);
  float softbox1 = smoothstep(0.80, 0.93, dot(R, normalize(vec3(0.6 + uPointer.x * 0.4, 0.85 + uPointer.y * 0.4, 0.5))));
  float softbox2 = smoothstep(0.78, 0.92, dot(R, normalize(vec3(-0.85, -0.35, 0.4))));
  float crest = smoothstep(-0.08, 0.14, vDisp);
  vec3 col = vec3(0.022, 0.025, 0.032);                       // liquid obsidian body
  col += mix(uAccent2, uAccent, crest) * fresnel * 1.1;
  col += mix(vec3(1.0), uAccent, 0.15) * softbox1 * 0.85;
  col += uAccent2 * softbox2 * 0.4;
  col += uAccent * pow(1.0 - ndotv, 6.0) * 0.75;               // grazing rim
  outColor = vec4(col, 1.0);
}`;

/* Icosphere: icosahedron subdivided `level` times, projected to radius r. */
function icosphere(level, r) {
  const t = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
    .map(p => { const l = Math.hypot(...p); return p.map(c => c / l); });
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let s = 0; s < level; s++) {
    const cache = new Map(), nf = [];
    const mid = (a, b) => {
      const k = a < b ? a * 1e6 + b : b * 1e6 + a;
      if (cache.has(k)) return cache.get(k);
      const p = [(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2], l = Math.hypot(...p);
      v.push(p.map(c => c / l)); cache.set(k, v.length - 1); return v.length - 1;
    };
    for (const [a, b, c] of f) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    f = nf;
  }
  return { pos: new Float32Array(v.flat().map(c => c * r)), idx: new Uint32Array(f.flat()) };
}

/* Tiny matrix helpers (column-major, like WebGL expects). */
const perspective = (fov, aspect, n, f) => { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f);
  return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]); };
const rotYX = (ry, rx, s) => { const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
  // Ry * Rx, scaled
  return new Float32Array([cy * s, 0, -sy * s, 0, sy * sx * s, cx * s, cy * sx * s, 0, sy * cx * s, -sx * s, cy * cx * s, 0, 0, 0, 0, 1]); };
const hexToLinear = h => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c => Math.pow(c / 255, 2.2)); };

export function ferrofluid(el, opts = {}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", pointerEvents: "none" });
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl) { el.classList.add("no-gl"); return { setAmp() {}, destroy() {} }; }
  el.append(canvas);

  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(prog, 0, "position"); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { el.classList.add("no-gl"); canvas.remove(); return { setAmp() {}, destroy() {} }; }
  gl.useProgram(prog);

  const small = matchMedia("(max-width: 900px)").matches;
  const { pos, idx } = icosphere(small ? 4 : 5, 1.38);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);

  const U = n => gl.getUniformLocation(prog, n);
  const u = { model: U("uModel"), view: U("uView"), proj: U("uProj"), time: U("uTime"), amp: U("uAmp"), ptr: U("uPointer"), a1: U("uAccent"), a2: U("uAccent2"), cam: U("uCamPos") };
  const camZ = 5.2;
  gl.uniformMatrix4fv(u.view, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -camZ, 1]));
  gl.uniform3f(u.cam, 0, 0, camZ);
  gl.uniform3fv(u.a1, hexToLinear(opts.accent || "#EE4B2B"));
  gl.uniform3fv(u.a2, hexToLinear(opts.accent2 || "#F4F1EC"));

  let w = 0, h = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
    w = Math.max(1, Math.round(el.clientWidth * dpr)); h = Math.max(1, Math.round(el.clientHeight * dpr));
    canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
    gl.uniformMatrix4fv(u.proj, false, perspective(36 * Math.PI / 180, w / h, .1, 50));
    if (!running) draw();
  };

  // State: time loops every 12 s; pointer eases toward its target; amp eases toward its target.
  let time = reduced ? 3.2 : 0, amp = 1, ampTarget = 1;
  const ptr = { x: 0, y: 0 }, ptrT = { x: 0, y: 0 };
  const draw = () => {
    const phase = time / 12 * Math.PI * 2;
    gl.uniformMatrix4fv(u.model, false, rotYX(phase * .5 + ptr.x * .4, Math.sin(phase) * .2 + ptr.y * .3, 1));
    gl.uniform1f(u.time, time); gl.uniform1f(u.amp, amp); gl.uniform2f(u.ptr, ptr.x, ptr.y);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
  };

  let running = false, raf = 0, prev = 0, visible = true;
  const frame = now => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - (prev || now)) / 1000, .05); prev = now;
    time = (time + dt) % 12;
    ptr.x += (ptrT.x - ptr.x) * .07; ptr.y += (ptrT.y - ptr.y) * .07;
    amp += (ampTarget - amp) * .08;
    draw();
  };
  const start = () => { if (running || reduced || !visible || document.hidden) return; running = true; prev = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  const area = opts.pointerArea || el;
  const onMove = e => { const r = el.getBoundingClientRect();
    ptrT.x = Math.max(-1.6, Math.min(1.6, ((e.clientX - r.left) / r.width - .5) * 2));
    ptrT.y = Math.max(-1.6, Math.min(1.6, -((e.clientY - r.top) / r.height - .5) * 2)); };
  const onLeave = () => { ptrT.x = 0; ptrT.y = 0; };
  if (!reduced) { area.addEventListener("pointermove", onMove); area.addEventListener("pointerleave", onLeave); }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const onVis = () => document.hidden ? stop() : start(); document.addEventListener("visibilitychange", onVis);
  resize(); draw(); start();

  return {
    canvas,
    setAmp(v) { ampTarget = v; if (reduced) { amp = v; draw(); } },
    destroy() { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis);
      area.removeEventListener("pointermove", onMove); area.removeEventListener("pointerleave", onLeave); canvas.remove(); },
  };
}


