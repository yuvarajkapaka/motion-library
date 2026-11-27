/* Water Ripples — a still surface you can touch: moving the cursor drags
   real ripples that spread, bounce and fade (a GPU wave simulation),
   with occasional raindrops when nobody is touching it.

   waterRipples(el, { color: "#0A2A33", light: "#BFF6FF", rain: true })
   Requires WebGL with float textures (all modern browsers).               */
export function waterRipples(el, { color = "#08262E", deep = "#020C10", light = "#BFF6FF", rain = true, damping = .985, strength = 1 } = {}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", pointerEvents: "none" });
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) { el.classList.add("motion-no-gl"); return { destroy() {} }; }
  el.prepend(canvas);
  gl.getExtension("OES_texture_float_linear");

  const VS = `#version 300 es
  in vec2 p; out vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  // Simulation: classic 2D wave equation on a height texture (r = height now, g = previous).
  const SIM = `#version 300 es
  precision highp float; in vec2 uv; out vec4 o;
  uniform sampler2D s; uniform vec2 px; uniform vec3 drop; uniform float damp;
  void main(){
    vec4 c = texture(s, uv);
    float avg = (texture(s, uv + vec2(px.x, 0.)).r + texture(s, uv - vec2(px.x, 0.)).r + texture(s, uv + vec2(0., px.y)).r + texture(s, uv - vec2(0., px.y)).r) * .5;
    float h = (avg - c.g) * damp;
    if (drop.z > 0.) { float d = length((uv - drop.xy) / px) ; h += drop.z * exp(-d * d / 18.); }
    o = vec4(h, c.r, 0., 1.);
  }`;
  // Render: shade from the height gradient, with a specular glint.
  const REN = `#version 300 es
  precision highp float; in vec2 uv; out vec4 o;
  uniform sampler2D s; uniform vec2 px; uniform vec3 uCol, uDeep, uLight;
  void main(){
    float hx = texture(s, uv + vec2(px.x, 0.)).r - texture(s, uv - vec2(px.x, 0.)).r;
    float hy = texture(s, uv + vec2(0., px.y)).r - texture(s, uv - vec2(0., px.y)).r;
    vec3 n = normalize(vec3(-hx * 6., -hy * 6., 1.));
    float spec = pow(max(dot(reflect(-normalize(vec3(.4, .6, 1.)), n), vec3(0., 0., 1.)), 0.), 40.);
    vec3 col = mix(uDeep, uCol, uv.y * .6 + .4 + n.x * .25);
    col += uLight * (spec * .8 + max(n.y, 0.) * .15);
    o = vec4(col, 1.);
  }`;
  const prog = (vs, fs) => { const pr = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(pr, sh); }
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); return pr; };
  const sim = prog(VS, SIM), ren = prog(VS, REN);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

  let tex = [], fbo = [], sw = 0, sh = 0, cur = 0;
  const makeTargets = () => {
    tex.forEach(t => gl.deleteTexture(t)); fbo.forEach(f => gl.deleteFramebuffer(f)); tex = []; fbo = [];
    sw = Math.max(64, Math.round(el.clientWidth / 2)); sh = Math.max(64, Math.round(el.clientHeight / 2));   // sim at half res
    for (let i = 0; i < 2; i++) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, sw, sh, 0, gl.RG, gl.FLOAT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); tex.push(t); fbo.push(f);
    }
  };
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(el.clientWidth * d)); canvas.height = Math.max(1, Math.round(el.clientHeight * d));
    makeTargets(); render();
  };
  let pending = null;
  const simulate = () => {
    gl.useProgram(sim); gl.viewport(0, 0, sw, sh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[1 - cur]);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
    gl.uniform1i(gl.getUniformLocation(sim, "s"), 0);
    gl.uniform2f(gl.getUniformLocation(sim, "px"), 1 / sw, 1 / sh);
    gl.uniform1f(gl.getUniformLocation(sim, "damp"), damping);
    gl.uniform3fv(gl.getUniformLocation(sim, "drop"), pending || [0, 0, 0]); pending = null;
    gl.drawArrays(gl.TRIANGLES, 0, 3); cur = 1 - cur;
  };
  const render = () => {
    gl.useProgram(ren); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
    gl.uniform1i(gl.getUniformLocation(ren, "s"), 0);
    gl.uniform2f(gl.getUniformLocation(ren, "px"), 1 / sw, 1 / sh);
    gl.uniform3fv(gl.getUniformLocation(ren, "uCol"), hex(color)); gl.uniform3fv(gl.getUniformLocation(ren, "uDeep"), hex(deep)); gl.uniform3fv(gl.getUniformLocation(ren, "uLight"), hex(light));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let last = 0, running = false, raf = 0, visible = true, touched = 0;
  const frame = now => {
    raf = requestAnimationFrame(frame);
    if (rain && now - touched > 1500 && Math.random() < .035) pending = [Math.random(), Math.random(), .9 * strength];
    simulate(); simulate(); render();
  };
  const start = () => { if (running || reduced || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onMove = e => {
    const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = 1 - (e.clientY - b.top) / b.height;
    const now = performance.now(); if (now - last < 16) return; last = now; touched = now;
    pending = [x, y, 1.6 * strength];
  };
  if (!reduced) el.addEventListener("pointermove", onMove);
  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(el);
  const onVis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", onVis);
  resize();
  if (reduced) { for (let i = 0; i < 5; i++) { pending = [.2 + i * .15, .5, 1.4]; for (let k = 0; k < 20; k++) simulate(); } render(); } else start();
  return { canvas, destroy() { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); el.removeEventListener("pointermove", onMove);
    gl.getExtension("WEBGL_lose_context")?.loseContext(); canvas.remove(); } };
}
