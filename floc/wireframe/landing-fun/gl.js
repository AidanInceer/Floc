import { clamp, loop, paused, still } from "./kit.js";

const TONES = {
  white: [["sheet"], ["ink-2", "pen-2", 0.25]],
  paper: [["sheet-2"], ["ink", "pen-2", 0.2]],
  stone: [["sheet-3", "ink-3", 0.12], ["sheet-3", "ink-3", 0.3]],
  ink: [["ink", "pen-deep", 0.35], ["paper", "pen", 0.12]],
  pen: [["pen"], ["pen", "pen-2", 0.25]],
  deep: [["pen-deep"], ["pen", "pen-2", 0.55]],
  sea: [["pastel-blue-edge", "pen", 0.42], ["pen-2", "pen", 0.12]],
  shallow: [["pastel-blue-edge", "pen", 0.08], ["pastel-blue-edge", "pen", 0.14]],
  sky: [["pastel-blue-edge"], ["pastel-blue-edge", "pen", 0.3]],
  grass: [["pastel-green-edge", "pastel-green-ink", 0.24], ["pastel-green-edge", "pastel-green-ink", 0.22]],
  meadow: [["pastel-green-edge", "pastel-green-ink", 0.06], ["pastel-green-edge", "pastel-green-ink", 0.34]],
  leaf: [["pastel-green-ink", "pastel-green-edge", 0.22], ["pastel-green-edge", "pastel-green-ink", 0.1]],
  sand: [["pastel-yellow", "pastel-yellow-edge", 0.6], ["pastel-yellow-edge", "pastel-yellow-ink", 0.22]],
  gold: [["pastel-yellow-edge", "pastel-yellow-ink", 0.3], ["pastel-yellow-ink", "pastel-yellow-edge", 0.35]],
  wood: [["pastel-yellow-ink", "pastel-yellow-edge", 0.3], ["pastel-yellow-edge", "pastel-yellow-ink", 0.3]],
  rose: [["pastel-red-edge"], ["pastel-red-edge", "pastel-red-ink", 0.35]],
  brick: [["pastel-red-ink", "pastel-red-edge", 0.32], ["pastel-red-ink", "pastel-red-edge", 0.45]],
  rust: [["pastel-red-ink"], ["pastel-red-ink", "pastel-red-edge", 0.65]],
  rock: [["pastel-red-edge", "ink-3", 0.5], ["pastel-red-edge", "ink-3", 0.35]],
  lamp: [["pastel-blue-ink", "pen", 0.4], ["pastel-yellow-ink"], [0, 1]],
  who1: [["pastel-blue-edge", "pastel-blue-ink", 0.5], ["pen", "pastel-blue-edge", 0.2]],
  who4: [["pastel-green-edge", "pastel-green-ink", 0.55], ["pastel-green-ink", "pastel-green-edge", 0.25]],
  who2: [["pastel-red-edge", "pastel-red-ink", 0.55], ["pastel-red-ink", "pastel-red-edge", 0.25]],
  who3: [["pastel-yellow-edge", "pastel-yellow-ink", 0.45], ["pastel-yellow-ink", "pastel-yellow-edge", 0.2]],
  who6: [["who-6", "who-6-ink", 0.6], ["who-6-ink", "who-6", 0.25]],
  who7: [["who-7", "who-7-ink", 0.35], ["who-7-ink", "who-7", 0.45]],
};
const NAMES = Object.keys(TONES);
export const toneId = (name) => NAMES.indexOf(name);

const VERT = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 s; layout(location=3) in vec2 uv;
uniform mat4 M, V, S; uniform float time; uniform vec2 shift; uniform int kind;
out vec3 N; out vec3 W; out vec4 L; out vec2 U; flat out int T; out float R;
void main(){
  vec4 w = M * vec4(p, 1.); vec3 m = mat3(M) * n;
  if (kind == 1) {
    float a = w.x * 1.1 + time * .9, b = w.z * 1.4 - time * .7, c = (w.x + w.z) * 2.3 + time * 1.3;
    w.y += .035 * sin(a) + .03 * sin(b) + .012 * sin(c);
  }
  if (kind == 2) { float f = 1. - uv.x, k = f * 6. - time * 5.; vec4 q = vec4(p, 1.); q.z += sin(k) * .14 * (.2 + f); q.y += cos(k * .7) * .05 * f; w = M * q; m = mat3(M) * normalize(vec3(cos(k) * .5, 0., 1.)); }
  N = m; W = w.xyz; L = S * vec4(w.xyz + normalize(m) * .03, 1.); U = uv; T = int(s.x + .5); R = s.y;
  gl_Position = V * w; gl_Position.xy += shift * gl_Position.w;
}`;
const FRAG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 N; in vec3 W; in vec4 L; in vec2 U; flat in int T; in float R;
uniform vec4 pal[${NAMES.length}]; uniform sampler2DShadow shade; uniform sampler2D pic; uniform bool drawn;
uniform vec3 sun, eye, centre; uniform vec4 tint; uniform float reveal, fade, time; uniform int kind;
out vec4 O;
float lightAt(){
  vec3 q = L.xyz * .5 + .5; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. || q.z > 1.) return 1.;
  float t = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) t += texture(shade, vec3(q.xy + vec2(x, y) * .00085, q.z - .0016));
  return t / 9.;
}
void main(){
  if (R > reveal) discard;
  float sh = lightAt();
  if (kind == 3) { float e = 1. - smoothstep(fade * .5, fade, length(W.xz - centre.xz)); float a = (1. - sh) * .22 * e; O = vec4(tint.rgb * a * .3, a); return; }
  vec3 n = normalize(N); vec3 v = normalize(eye - W);
  if (kind == 1) { float c = (W.x + W.z) * 2.3 + time * 1.3; float e = W.x * 3.1 - W.z * 2.2 + time * 1.7; n = normalize(vec3(-.0385 * cos(W.x * 1.1 + time * .9) - .0276 * cos(c) - .03 * cos(e), 1., -.042 * cos(W.z * 1.4 - time * .7) - .0276 * cos(c) + .022 * cos(e))); }
  if (dot(n, v) < 0. && kind != 1) n = -n;
  vec4 base = pal[T];
  if (drawn && U.x >= 0.) { vec4 t = texture(pic, U); base.rgb = mix(base.rgb, t.rgb / max(t.a, .001), t.a); }
  float lit = smoothstep(-.12, .72, dot(n, sun)) * sh;
  vec3 c = base.rgb * mix(tint.rgb * (.84 + .16 * n.y), vec3(1.05), lit);
  float rim = pow(1. - max(dot(n, v), 0.), 3.);
  c += rim * .1 * (.4 + .6 * lit);
  float gloss = pow(max(dot(n, normalize(sun + v)), 0.), kind == 1 ? 90. : 46.);
  c += gloss * sh * (kind == 1 ? .5 : .16);
  c = mix(c, base.rgb, base.a);
  float a = 1.;
  if (kind == 1) a = 1. - smoothstep(fade * .62, fade, length(W.xz - centre.xz));
  O = vec4(c * a, a);
}`;
const DEPTH = `#version 300 es
precision highp float; in float R; uniform float reveal; void main(){ if (R > reveal) discard; }`;

export const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3];
  return o;
};
export function place([x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], s = 1) {
  const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s];
  const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
  return new Float32Array([(c * e + d * b * f) * sx, a * f * sx, (c * b * f - d * e) * sx, 0, (d * b * e - c * f) * sy, a * e * sy, (d * f + c * b * e) * sy, 0, d * a * sz, -b * sz, c * a * sz, 0, x, y, z, 1]);
}
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
function look(eye, at) {
  const z = norm(sub(eye, at));
  const x = norm(cross([0, 1, 0], z));
  const y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
}
const lens = (fov, aspect, near, far) => { const f = 1 / Math.tan(fov / 2); return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]); };
const flat = (s, near, far) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (near - far), 0, 0, 0, (far + near) / (near - far), 1]);

export function node(mesh = null, at = {}) {
  return { mesh, pos: [0, 0, 0], rot: [0, 0, 0], size: 1, kids: [], reveal: 9, kind: 0, pic: null, off: false, ...at };
}
export const group = (kids, at = {}) => node(null, { kids, ...at });

const MAP = 2048;
let gpu = null;
function boot() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const build = (fs) => {
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog, sh);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    const spots = {};
    return { prog, at: (name) => (name in spots ? spots[name] : (spots[name] = gl.getUniformLocation(prog, name))) };
  };
  const depth = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return { canvas, gl, main: build(FRAG), dark: build(DEPTH), depth, fbo, vaos: new WeakMap(), pics: new WeakMap() };
}
const engine = () => {
  if (gpu === null) { try { gpu = boot() || false; } catch (e) { console.error(e); gpu = false; } }
  return gpu;
};
export const has3d = () => Boolean(engine());

function vao(g, mesh) {
  const { gl, vaos } = g;
  if (vaos.has(mesh)) return vaos.get(mesh);
  const v = gl.createVertexArray();
  gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
  [[3, 0], [3, 12], [2, 24], [2, 32]].forEach(([n, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, off); });
  vaos.set(mesh, v);
  return v;
}
function picture(g, pic) {
  const { gl, pics } = g;
  let p = pics.get(pic);
  if (!p) { p = { tex: gl.createTexture(), at: -1 }; pics.set(pic, p); }
  gl.bindTexture(gl.TEXTURE_2D, p.tex);
  if (p.at === (pic.version || 0)) return;
  p.at = pic.version || 0;
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
let [inks, inked] = [null, ""];
export const isDark = () => document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
export const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
function palette() {
  const now = isDark() ? "d" : "l";
  if (inked === now && inks) return inks;
  const rgb = (name) => { probe.fillStyle = token(name); probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255); };
  inks = new Float32Array(NAMES.flatMap((n) => {
    const [a, b, k = 0] = TONES[n][isDark() ? 1 : 0];
    const [p, q] = [rgb(a), rgb(b || a)];
    return [...p.map((v, i) => v + (q[i] - v) * k), TONES[n][2] ? TONES[n][2][isDark() ? 1 : 0] : 0];
  }));
  inked = now;
  return inks;
}

function gather(n, parent, out) {
  if (n.off) return out;
  n.world = mul(parent, place(n.pos, n.rot, n.size));
  if (n.mesh) out.push(n);
  n.kids.forEach((k) => gather(k, n.world, out));
  return out;
}

export function paint(target, scene, time) {
  const g = engine();
  if (!g) return;
  const { gl, canvas } = g;
  const k = Math.min(innerWidth < 760 ? 1.6 : 2, devicePixelRatio || 1);
  const [w, h] = [Math.round(target.clientWidth * k), Math.round(target.clientHeight * k)];
  if (!w || !h) return;
  if (target.width !== w || target.height !== h) [target.width, target.height] = [w, h];
  if (canvas.width < w || canvas.height < h) [canvas.width, canvas.height] = [Math.max(canvas.width, w), Math.max(canvas.height, h)];
  const { eye, at, fov = 0.6, shift = [0, 0] } = scene.cam;
  const { from = [-0.55, 1, 0.5], reach = 8, at: hub = at } = scene.light || {};
  const sun = norm(from);
  const S = mul(flat(reach, 0.1, reach * 6), look(hub.map((v, i) => v + sun[i] * reach * 3), hub));
  const V = mul(lens(fov, w / h, 0.2, 140), look(eye, at));
  scene.view = V;
  const list = gather(scene.root, place(), []);
  const draw = (p, shadows) => {
    gl.useProgram(p.prog);
    gl.uniformMatrix4fv(p.at("V"), false, shadows ? S : V);
    gl.uniformMatrix4fv(p.at("S"), false, S);
    gl.uniform1f(p.at("time"), time);
    gl.uniform2fv(p.at("shift"), shadows ? [0, 0] : shift);
    for (const n of list) {
      if (shadows && (n.kind === 1 || n.kind === 3)) continue;
      gl.uniformMatrix4fv(p.at("M"), false, n.world);
      gl.uniform1i(p.at("kind"), n.kind);
      gl.uniform1f(p.at("reveal"), n.reveal);
      if (!shadows) {
        gl.uniform1i(p.at("drawn"), n.pic ? 1 : 0);
        if (n.pic) { gl.activeTexture(gl.TEXTURE1); picture(g, n.pic); }
        gl[n.kind === 1 || n.kind === 3 ? "enable" : "disable"](gl.BLEND);
      }
      gl.bindVertexArray(vao(g, n.mesh));
      gl.drawArrays(gl.TRIANGLES, 0, n.mesh.count);
    }
  };
  gl.bindFramebuffer(gl.FRAMEBUFFER, g.fbo);
  gl.viewport(0, 0, MAP, MAP);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(1.5, 3);
  draw(g.dark, true);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const { main } = g;
  gl.useProgram(main.prog);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, g.depth);
  gl.uniform1i(main.at("shade"), 0);
  gl.uniform1i(main.at("pic"), 1);
  gl.uniform4fv(main.at("pal"), palette());
  gl.uniform3fv(main.at("sun"), sun);
  gl.uniform3fv(main.at("eye"), eye);
  gl.uniform3fv(main.at("centre"), scene.centre || hub);
  gl.uniform1f(main.at("fade"), scene.fade || 30);
  gl.uniform4fv(main.at("tint"), isDark() ? [0.5, 0.53, 0.72, 1] : [0.7, 0.71, 0.86, 1]);
  draw(main, false);
  const ctx = target.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
}

export function onScreen(scene, target, p) {
  const [v, s] = [scene.view, scene.cam.shift || [0, 0]];
  const q = [0, 1, 3].map((r) => v[r] * p[0] + v[r + 4] * p[1] + v[r + 8] * p[2] + v[r + 12]);
  return [(q[0] / q[2] + s[0] + 1) / 2 * target.clientWidth, (1 - (q[1] / q[2] + s[1])) / 2 * target.clientHeight, q[2]];
}

export function play(target, scene, step) {
  if (!has3d()) { target.closest("[data-3d]")?.classList.add("no-3d"); return { draw() {} }; }
  let clock = 0;
  const draw = () => { step(clock, 0); paint(target, scene, clock); };
  new ResizeObserver(() => { if (still() || paused()) draw(); }).observe(target);
  new MutationObserver(() => { if (still() || paused()) draw(); }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  if (still()) { clock = 1e3; draw(); document.fonts.ready.then(draw); return { draw }; }
  loop(target, (ms, dt) => { clock = ms / 1000; step(clock, clamp(dt, 0, 0.05)); paint(target, scene, clock); });
  return { draw };
}
