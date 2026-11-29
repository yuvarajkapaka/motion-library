/* ==================================================================
   shaderCanvas — runs one fragment shader across an element.
   Shared by every shader background in the library.

   Handles: canvas sizing + device pixel ratio, a pointer that eases
   toward the cursor, pausing when off-screen or the tab is hidden,
   prefers-reduced-motion (renders a single still frame), and a lost
   GPU context (phones drop them under memory pressure): the canvas fades
   out to the element's CSS background and rebuilds if the context returns.

   Frame budget: it draws at most `fps` times a second, evenly paced on fast
   screens, and with `adaptive` (the default) it joins a page-wide governor
   that lowers every shader's render resolution while frames run slow and
   raises it again when there is headroom (see frame-budget.js).

   Uniforms always available to the shader:
     uniform float uTime;   // seconds
     uniform vec2  uRes;    // canvas size in pixels
     uniform vec2  uMouse;  // pointer, 0..1, eased (0.5, 0.5 when idle)
     uniform float uHover;  // 0..1, eases to 1 while the pointer is over
   ================================================================== */

import { pacer, governor } from "./frame-budget.js";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

export const hexToRgb = hex => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function shaderCanvas(el, { frag, uniforms = {}, dpr = 1.5, speed = 1, pointerArea, stillTime = 4, fps = 60, adaptive = true } = {}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", pointerEvents: "none", opacity: "0", transition: "opacity .9s ease" });   // fades in on its first frame
  const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl) { el.classList.add("motion-no-gl"); return { set() {}, destroy() {}, canvas: null }; }
  el.prepend(canvas);

  // Compile without waiting. With KHR_parallel_shader_compile the GPU compiles in the background and
  // we poll once per frame, so a big shader never freezes the page; without it, this behaves as before.
  const FRAG = "precision highp float;\nuniform float uTime; uniform vec2 uRes; uniform vec2 uMouse; uniform float uHover;\n" + frag;
  const sh = (type, src) => { const s = gl.createShader(type); if (!s) return null; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  let vs = null, fs = null, prog = null, parallel = null, U = {}, ready = false, dead = false, poll = 0;
  const vals = { ...uniforms };   // the latest value of every uniform, re-sent after a rebuild
  const uloc = n => (U[n] ??= gl.getUniformLocation(prog, n));
  const setU = (name, v) => {
    vals[name] = v;
    if (!ready) return;
    const l = uloc(name); if (l == null) return;
    if (typeof v === "string") v = hexToRgb(v);
    if (typeof v === "number") gl.uniform1f(l, v);
    else if (v.length === 2) gl.uniform2fv(l, v);
    else if (v.length === 3) gl.uniform3fv(l, v);
    else if (v.length === 4) gl.uniform4fv(l, v);
  };

  let w = 1, h = 1;
  const resize = () => {
    const r = Math.min(devicePixelRatio || 1, dpr) * (adaptive ? governor.scale : 1);
    const nw = Math.max(1, Math.round(el.clientWidth * r)), nh = Math.max(1, Math.round(el.clientHeight * r));
    if (nw !== w || nh !== h) { w = nw; h = nh; canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    draw();                                             // a resize clears the canvas: refill it in the same frame
  };

  let time = reduced ? stillTime : 0, hover = 0, hoverT = 0, shown = false;
  const m = [.5, .5], mT = [.5, .5];
  const draw = () => {
    if (!ready) return;
    setU("uTime", time); setU("uRes", [w, h]); setU("uMouse", m); setU("uHover", hover);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!shown) { shown = true; requestAnimationFrame(() => { canvas.style.opacity = "1"; }); }
  };

  let running = false, raf = 0, prev = 0, visible = true, unwatch = null;
  const pace = pacer(fps);
  const frame = now => {
    raf = requestAnimationFrame(frame);
    if (!pace(now)) return;
    const dt = Math.min((now - (prev || now)) / 1000, .05); prev = now;
    time += dt * speed;
    m[0] += (mT[0] - m[0]) * .06; m[1] += (mT[1] - m[1]) * .06; hover += (hoverT - hover) * .06;
    draw();
  };
  const start = () => { if (!ready || running || reduced || !visible || document.hidden) return; running = true; prev = 0; raf = requestAnimationFrame(frame); if (adaptive) unwatch = governor.watch(resize); };
  const stop = () => { running = false; cancelAnimationFrame(raf); unwatch?.(); unwatch = null; };

  const finish = () => {
    if (dead || gl.isContextLost()) return;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs) || gl.getProgramInfoLog(prog));
      el.classList.add("motion-no-gl"); canvas.remove(); return;
    }
    gl.useProgram(prog);
    // One triangle that covers the whole viewport.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ready = true; el.classList.remove("motion-no-gl");
    Object.entries(vals).forEach(([k, v]) => setU(k, v));
    resize(); draw(); start();
  };
  const wait = () => { if (dead || gl.isContextLost()) return; if (gl.getProgramParameter(prog, parallel.COMPLETION_STATUS_KHR)) finish(); else poll = requestAnimationFrame(wait); };
  const build = () => {
    ready = false; U = {};
    if (gl.isContextLost()) return;                      // wait for "webglcontextrestored"
    vs = sh(gl.VERTEX_SHADER, VERT); fs = sh(gl.FRAGMENT_SHADER, FRAG); prog = gl.createProgram();
    if (!vs || !fs || !prog) { el.classList.add("motion-no-gl"); return; }
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    parallel = gl.getExtension("KHR_parallel_shader_compile");
    if (parallel) poll = requestAnimationFrame(wait); else finish();
  };
  // The GPU context can be taken away (memory pressure, a driver reset). Fade out to the CSS background
  // instead of throwing, and rebuild everything if the browser gives the context back.
  const onLost = e => { e.preventDefault(); stop(); cancelAnimationFrame(poll); ready = false; shown = false; canvas.style.opacity = "0"; };
  const onRestored = () => { if (!dead) build(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  build();

  // The pointer is tracked on the window and tested against the element's box, so content layered on
  // top of the background (headings, buttons) never blocks the cursor effect.
  const area = pointerArea || el;
  const onLeave = () => { mT[0] = .5; mT[1] = .5; hoverT = 0; };
  const onMove = e => {
    if (!visible) return;
    const a = area.getBoundingClientRect();
    if (e.clientX < a.left || e.clientX > a.right || e.clientY < a.top || e.clientY > a.bottom) { if (hoverT) onLeave(); return; }
    const b = el.getBoundingClientRect(); mT[0] = (e.clientX - b.left) / b.width; mT[1] = 1 - (e.clientY - b.top) / b.height; hoverT = 1;
  };
  const onOut = e => { if (!e.relatedTarget) onLeave(); };   // pointer left the window
  if (!reduced) { addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("pointerout", onOut); }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);

  return {
    canvas,
    /** Change a uniform live, e.g. set("uColorA", "#ff0044"). */
    set(name, v) { setU(name, v); if (!running) draw(); },
    destroy() {
      dead = true; cancelAnimationFrame(poll);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis);
      removeEventListener("pointermove", onMove); document.removeEventListener("pointerout", onOut);
      gl.getExtension("WEBGL_lose_context")?.loseContext(); canvas.remove();
    },
  };
}

/* Shared GLSL: 2D/3D simplex noise and fractal sums (Ashima / Stefan Gustavson, MIT). */
export const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec2 v){
  const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
  vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
  vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod289(i);
  vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
  vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.); m=m*m; m=m*m;
  vec3 x=2.*fract(p*C.www)-1.; vec3 h=abs(x)-.5; vec3 ox=floor(x+.5); vec3 a0=x-ox;
  m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
  vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw; return 130.*dot(m,g);
}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.); const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy; i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857; vec3 ns=n_*D.wyz-D.xzx; vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_); vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw); vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.; vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3))); p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*snoise(p); p*=2.02; a*=.5; } return s; }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*snoise(p); p*=2.02; a*=.5; } return s; }
`;
