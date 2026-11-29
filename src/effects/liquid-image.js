/* Liquid Image — hovering an image turns it to liquid: it ripples around the
   cursor, smears in the direction you move, and splits into a faint RGB
   fringe, then settles back to the clean picture. WebGL, one per image.

   liquidImage(img, { strength: 1, radius: .45, rgb: 1 })
   The image must be same-origin (or a data: URL) to be used as a texture.     */
import { reduced, finePointer } from "../core/util.js";

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `precision highp float;
varying vec2 v; uniform sampler2D uTex; uniform vec2 uMouse, uVel, uCover; uniform float uHover, uTime, uR, uS, uRGB, uAsp;
void main(){
  vec2 uv = vec2(v.x, 1. - v.y);
  vec2 d = (uv - uMouse) * vec2(uAsp, 1.);
  float len = length(d), fall = pow(smoothstep(uR, 0., len), .6) * uHover;
  vec2 off = -uVel * fall * 7. * uS;                                       // smear with the motion
  off += normalize(d + 1e-5) * sin(len * 30. - uTime * 6.) * .022 * fall * uS;   // ripple rings
  off += vec2(sin(uv.y * 14. + uTime * 2.), cos(uv.x * 12. + uTime * 1.7)) * .008 * fall * uS;   // wobble
  vec2 c = (uv + off - .5) * uCover + .5;                                   // object-fit: cover
  float split = (.008 + length(uVel) * 1.4) * fall * uRGB;
  gl_FragColor = vec4(texture2D(uTex, c + vec2(split, 0.)).r, texture2D(uTex, c).g, texture2D(uTex, c - vec2(split, 0.)).b, 1.);
}`;

export function liquidImage(img, { strength = 1, radius = .45, rgb = 1 } = {}) {
  if (reduced() || !finePointer()) return { destroy() {} };   // it only answers a mouse, so touch screens skip the GPU work
  const host = img.parentElement;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", opacity: "0" });
  const gl = canvas.getContext("webgl", { premultipliedAlpha: false });
  if (!gl) return { destroy() {} };
  host.append(canvas);
  const sh = (t, s) => { const o = gl.createShader(t); if (!o) return null; gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG), prog = gl.createProgram();
  if (!vs || !fs || !prog) { canvas.remove(); return { destroy() {} }; }   // context already lost: the plain image stays
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.uniform1f(U("uR"), radius); gl.uniform1f(U("uS"), strength); gl.uniform1f(U("uRGB"), rgb);

  let ready = false, raf = 0, hover = 0, hoverT = 0, mx = .5, my = .5, tx = .5, ty = .5, vx = 0, vy = 0, t0 = performance.now();
  const upload = () => { try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); ready = true; resize(); } catch { /* cross-origin image: leave it alone */ } };
  const resize = () => {
    const r = Math.min(devicePixelRatio || 1, 2), w = host.clientWidth, h = host.clientHeight;
    canvas.width = Math.max(1, w * r); canvas.height = Math.max(1, h * r); gl.viewport(0, 0, canvas.width, canvas.height);
    const ia = img.naturalWidth / img.naturalHeight, ca = w / h;
    gl.uniform2f(U("uCover"), ca > ia ? 1 : ca / ia, ca > ia ? ia / ca : 1); gl.uniform1f(U("uAsp"), ca);
    draw();
  };
  const draw = () => {
    if (!ready) return;
    gl.uniform2f(U("uMouse"), mx, my); gl.uniform2f(U("uVel"), vx, vy); gl.uniform1f(U("uHover"), hover); gl.uniform1f(U("uTime"), (performance.now() - t0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = () => {
    const px = mx, py = my;
    mx += (tx - mx) * .14; my += (ty - my) * .14;
    vx += ((mx - px) - vx) * .25; vy += ((my - py) - vy) * .25;
    hover += (hoverT - hover) * .08;
    draw();
    const busy = hoverT > 0 || hover > .002 || Math.abs(vx) + Math.abs(vy) > 1e-4;
    canvas.style.opacity = hover > .002 ? "1" : "0";
    raf = busy ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf && ready) raf = requestAnimationFrame(tick); };
  // If the GPU context is taken away, step aside: the untouched image underneath is the fallback.
  canvas.addEventListener("webglcontextlost", () => { ready = false; cancelAnimationFrame(raf); raf = 0; canvas.style.opacity = "0"; });
  const onMove = e => { const b = host.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = (e.clientY - b.top) / b.height; hoverT = 1; kick(); };
  const onLeave = () => { hoverT = 0; kick(); };
  host.addEventListener("pointermove", onMove); host.addEventListener("pointerleave", onLeave);
  img.complete && img.naturalWidth ? upload() : img.addEventListener("load", upload, { once: true });
  const ro = new ResizeObserver(() => ready && resize()); ro.observe(host);
  return { destroy() { cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave); canvas.remove(); } };
}
