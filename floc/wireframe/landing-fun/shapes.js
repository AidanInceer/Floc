import { toneId } from "./gl.js";

const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const quad = (o, a, b, c, d, na, nb = na, nc = na, nd = na) => { o.p.push(a, b, c, a, c, d); o.n.push(na, nb, nc, na, nc, nd); };

export function box(w, h, d, r = 0.04, steps = 3) {
  const o = { p: [], n: [] };
  const half = [w / 2, h / 2, d / 2];
  r = Math.min(r, ...half);
  const line = (s) => {
    const inner = s - r;
    const rim = Array.from({ length: steps + 1 }, (_, i) => Math.tan((i / steps) * (Math.PI / 4)) * r);
    return [...rim.map((v) => -inner - v).reverse(), ...rim.map((v) => inner + v)];
  };
  const ease = (p) => {
    const c = p.map((v, i) => Math.min(half[i] - r, Math.max(r - half[i], v)));
    const n = norm(p.map((v, i) => v - c[i]));
    return [c.map((v, i) => v + n[i] * r), n];
  };
  for (const [u, v, k] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const side of [-1, 1]) {
    const [us, vs] = [line(half[u]), line(half[v])];
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {
      const at = (a, b) => { const q = [0, 0, 0]; q[u] = a; q[v] = b; q[k] = side * half[k]; return ease(q); };
      const [a, b, c, e] = [at(us[i], vs[j]), at(us[i + 1], vs[j]), at(us[i + 1], vs[j + 1]), at(us[i], vs[j + 1])];
      quad(o, a[0], b[0], c[0], e[0], a[1], b[1], c[1], e[1]);
    }
  }
  return o;
}

export function lathe(profile, segs = 28, smooth = false) {
  const o = { p: [], n: [] };
  const slope = profile.slice(1).map(([r, y], i) => norm([y - profile[i][1], profile[i][0] - r]));
  const lean = (i, e) => {
    if (!smooth) return slope[e];
    const [a, b] = [slope[Math.max(0, i - 1)], slope[Math.min(slope.length - 1, i)]];
    return norm([a[0] + b[0], a[1] + b[1]]);
  };
  for (let s = 0; s < segs; s++) {
    const [a0, a1] = [(s / segs) * Math.PI * 2, ((s + 1) / segs) * Math.PI * 2];
    const at = ([r, y], a) => [Math.cos(a) * r, y, Math.sin(a) * r];
    const nn = ([nr, ny], a) => [Math.cos(a) * nr, ny, Math.sin(a) * nr];
    for (let i = 0; i < profile.length - 1; i++) {
      const [p, q, np, nq] = [profile[i], profile[i + 1], lean(i, i), lean(i + 1, i)];
      quad(o, at(p, a0), at(q, a0), at(q, a1), at(p, a1), nn(np, a0), nn(nq, a0), nn(nq, a1), nn(np, a1));
    }
  }
  return o;
}
export const ball = (r = 1, segs = 22) => lathe(Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + (i / 12) * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r]; }), segs, true);
export const tin = (r0, r1, h, segs = 28) => lathe([[0, 0], [r0, 0], [r1, h], [0, h]], segs);
export function puck(r, h, e = 0.04, segs = 32) {
  const low = [0, 0.4, 0.8, 1].map((k) => [r - e + Math.sin(k * Math.PI / 2) * e, e - Math.cos(k * Math.PI / 2) * e]);
  const high = [0, 0.4, 0.8, 1].map((k) => [r - e + Math.cos(k * Math.PI / 2) * e, h - e + Math.sin(k * Math.PI / 2) * e]);
  return lathe([[0, 0], ...low, ...high, [0, h]], segs);
}

function clip(points) {
  const area = points.reduce((s, p, i) => { const q = points[(i + 1) % points.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  const pts = area > 0 ? points : [...points].reverse();
  const idx = pts.map((_, i) => i);
  const tris = [];
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = 0;
  while (idx.length > 3 && guard++ < 4000) {
    const ear = idx.findIndex((b, i) => {
      const [a, c] = [idx[(i + idx.length - 1) % idx.length], idx[(i + 1) % idx.length]];
      if (turn(pts[a], pts[b], pts[c]) <= 0) return false;
      return !idx.some((q) => q !== a && q !== b && q !== c && turn(pts[a], pts[b], pts[q]) >= 0 && turn(pts[b], pts[c], pts[q]) >= 0 && turn(pts[c], pts[a], pts[q]) >= 0);
    });
    const i = ear < 0 ? 0 : ear;
    tris.push([idx[(i + idx.length - 1) % idx.length], idx[i], idx[(i + 1) % idx.length]]);
    idx.splice(i, 1);
  }
  tris.push(idx);
  return { pts, tris };
}
export function slab(points, y0, y1, bevel = 0.05) {
  const o = { p: [], n: [] };
  const { pts, tris } = clip(points);
  const inset = pts.map((p, i) => {
    const [a, b] = [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]];
    const d = norm([b[0] - a[0], b[1] - a[1]]);
    return [p[0] - d[1] * bevel, p[1] + d[0] * bevel, d];
  });
  tris.forEach((t) => t.forEach((i) => { o.p.push([inset[i][0], y1, inset[i][1]]); o.n.push([0, 1, 0]); }));
  tris.forEach((t) => t.forEach((i) => { o.p.push([pts[i][0], y0, pts[i][1]]); o.n.push([0, -1, 0]); }));
  pts.forEach((p, i) => {
    const j = (i + 1) % pts.length;
    const q = pts[j];
    const [np, nq] = [inset[i][2], inset[j][2]].map((d) => [d[1], 0, -d[0]]);
    const mid = y1 - bevel;
    quad(o, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], mid, q[1]], [p[0], mid, p[1]], np, nq, nq, np);
    quad(o, [p[0], mid, p[1]], [q[0], mid, q[1]], [inset[j][0], y1, inset[j][1]], [inset[i][0], y1, inset[i][1]], np, nq, [0, 1, 0], [0, 1, 0]);
  });
  return o;
}
export function panel(w, h, cols = 1, uv = [0, 0, 1, 1]) {
  const o = { p: [], n: [], u: [] };
  for (let i = 0; i < cols; i++) {
    const [a, b] = [i / cols, (i + 1) / cols];
    const [x0, x1] = [(a - 0.5) * w, (b - 0.5) * w];
    quad(o, [x0, -h / 2, 0], [x1, -h / 2, 0], [x1, h / 2, 0], [x0, h / 2, 0], [0, 0, 1]);
    const [u0, u1] = [uv[0] + (uv[2] - uv[0]) * a, uv[0] + (uv[2] - uv[0]) * b];
    o.u.push([u0, uv[1]], [u1, uv[1]], [u1, uv[3]], [u0, uv[1]], [u1, uv[3]], [u0, uv[3]]);
  }
  return o;
}
export function roof(w, h, d) {
  const o = { p: [], n: [] };
  const [x, z] = [w / 2, d / 2];
  const n = norm([0, z, h]);
  quad(o, [-x, 0, z], [x, 0, z], [x, h, 0], [-x, h, 0], n);
  quad(o, [x, 0, -z], [-x, 0, -z], [-x, h, 0], [x, h, 0], [0, n[1], -n[2]]);
  o.p.push([x, 0, z], [x, 0, -z], [x, h, 0], [-x, 0, z], [-x, h, 0], [-x, 0, -z]);
  o.n.push([1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
  return o;
}
export function ring(r, t, segs = 26, arc = 1) {
  const o = { p: [], n: [] };
  const at = (i, j) => { const [a, b] = [(i / segs) * Math.PI * 2 * arc, (j / 10) * Math.PI * 2]; const n = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]; return [[Math.cos(a) * r + n[0] * t, Math.sin(a) * r + n[1] * t, n[2] * t], n]; };
  for (let i = 0; i < segs; i++) for (let j = 0; j < 10; j++) { const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; quad(o, a[0], b[0], c[0], d[0], a[1], b[1], c[1], d[1]); }
  return o;
}
export function sheet(r, rings = 40, segs = 72) {
  const o = { p: [], n: [] };
  const at = (i, s) => { const k = (i / rings) ** 1.5 * r; const a = (s / segs) * Math.PI * 2; return [Math.cos(a) * k, 0, Math.sin(a) * k]; };
  for (let i = 0; i < rings; i++) for (let s = 0; s < segs; s++) quad(o, at(i, s), at(i + 1, s), at(i + 1, s + 1), at(i, s + 1), [0, 1, 0]);
  return o;
}

export function mould() {
  const v = [];
  const api = {
    add(shape, tone, m = null, reveal = 0) {
      const id = toneId(tone);
      shape.p.forEach((p, i) => {
        const n = shape.n[i];
        const q = m ? [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]] : p;
        const l = m ? [Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])] : null;
        const e = m ? norm([0, 1, 2].map((r) => (m[r] * n[0]) / l[0] ** 2 + (m[4 + r] * n[1]) / l[1] ** 2 + (m[8 + r] * n[2]) / l[2] ** 2)) : n;
        v.push(...q, ...e, id, reveal, ...(shape.u ? shape.u[i] : [-1, -1]));
      });
      return api;
    },
    done: () => ({ data: new Float32Array(v), count: v.length / 10 }),
  };
  return api;
}
