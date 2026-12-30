import { HEAT } from "./screens.js";
import { SICILY } from "./maps.js";
import { clamp, ease, mix } from "./kit.js";
import { group, isDark, node, place, token } from "./gl.js";
import { ball, box, lathe, mould, panel, puck, ring, roof, slab, tin } from "./shapes.js";

export const CREW = ["who1", "who4", "who2", "who3", "who6", "who7"];
const TAU = Math.PI * 2;
const HUES = { ink: ["ink", "paper"], pen: ["pen", "pastel-blue-edge"], soft: ["ink-2", "sheet-3"], line: ["rule-2", "ink-3"], red: ["pastel-red-ink", "pastel-red-edge"], green: ["pastel-green-ink", "pastel-green-edge"], wash: ["pastel-blue", "ink-3"], mint: ["pastel-green-edge", "pastel-green-ink"], sheet: ["sheet", "ink-2"] };
const hue = (name) => token(HUES[name][isDark() ? 1 : 0]);
const face = (size, weight = 800) => `${weight} ${size}px "Red Hat Display", "Red Hat Text", sans-serif`;
const live = new Set();
new MutationObserver(() => live.forEach((c) => c.refresh())).observe(document.documentElement, { attributeFilter: ["data-theme"] });
Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Red Hat Display"`))).then(() => live.forEach((c) => c.refresh()), () => {});
export function picture(w, h, draw) {
  const c = document.createElement("canvas");
  [c.width, c.height, c.version] = [w, h, 0];
  const g = c.getContext("2d");
  c.refresh = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h); c.version += 1; };
  live.add(c);
  c.refresh();
  return c;
}
const text = (g, words, x, y, font, colour, align = "left") => { g.font = font; g.fillStyle = hue(colour); g.textAlign = align; g.fillText(words, x, y); };

export const arcs = (a, b, k, high) => [mix(a[0], b[0], k), mix(a[1], b[1], k) + Math.sin(k * Math.PI) * high, mix(a[2], b[2], k)];
export const beat = (t, start, length) => clamp((t - start) / length);
const spring = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-6.5 * k) * Math.cos(k * 9.5));

export function plane() {
  const m = mould();
  const side = place([0, 0, 0], [0, 0, -Math.PI / 2]);
  m.add(lathe([[0, -1.12], [0.05, -1.08], [0.11, -0.85], [0.17, -0.5], [0.2, -0.1], [0.2, 0.55], [0.18, 0.78], [0.12, 0.95], [0.05, 1.03], [0, 1.05]], 26, true), "white", side);
  const wing = [[0.3, 0.1], [-0.02, 1.28], [-0.24, 1.3], [-0.16, 0.1]];
  const tail = [[-0.78, 0.05], [-0.98, 0.48], [-1.12, 0.48], [-1.05, 0.05]];
  for (const s of [1, -1]) {
    m.add(slab(wing.map(([x, z]) => [x, z * s]), -0.09, -0.045, 0.02), "pen");
    m.add(slab(tail.map(([x, z]) => [x, z * s]), 0.05, 0.085, 0.012), "pen");
    m.add(box(0.13, 0.1, 0.03, 0.015), "deep", place([-0.14, -0.02, 1.27 * s], [0, 0, 0.4]));
    m.add(lathe([[0, -0.17], [0.05, -0.16], [0.085, 0.02], [0.08, 0.17], [0.05, 0.18], [0, 0.12]], 18, true), "deep", place([0.16, -0.16, 0.5 * s], [0, 0, -Math.PI / 2]));
    for (let i = 0; i < 7; i++) m.add(ball(0.027, 10), "ink", place([0.48 - i * 0.14, 0.055, 0.183 * s], [0, 0, 0], [1, 1.2, 0.5]));
  }
  m.add(slab([[-0.7, 0.1], [-1.02, 0.56], [-1.19, 0.56], [-1.08, 0.1]], -0.022, 0.022, 0.01), "deep", place([0, 0, 0], [-Math.PI / 2, 0, 0]));
  m.add(ball(0.13, 18), "ink", place([0.78, 0.075, 0], [0, 0, -0.35], [0.95, 0.62, 0.95]));
  return node(m.done());
}

export function pawn(tone) {
  const m = mould();
  m.add(lathe([[0, 0], [0.17, 0], [0.18, 0.03], [0.16, 0.08], [0.1, 0.2], [0.07, 0.32], [0.09, 0.36], [0.03, 0.38], [0, 0.38]], 22, true), tone);
  m.add(ball(0.125, 18), tone, place([0, 0.47, 0]));
  return node(m.done());
}
const TREE = (m, x, y, z, s, kind) => {
  m.add(tin(0.03, 0.025, 0.14, 8), "wood", place([x, y, z], [0, 0, 0], s));
  if (kind) m.add(lathe([[0, 0], [0.1, 0.06], [0.11, 0.2], [0.05, 0.46], [0, 0.56]], 12, true), "leaf", place([x, y + 0.09 * s, z], [0, 0, 0], s));
  else m.add(ball(0.16, 12), "leaf", place([x, y + 0.24 * s, z], [0, x, 0], [s, s * 0.85, s]));
};
const HOUSE = (m, x, y, z, w, h, d, tone, turn = 0, top = "brick") => {
  const at = (px, py, pz, r = [0, turn, 0]) => place([x + Math.cos(turn) * px + Math.sin(turn) * pz, y + py, z - Math.sin(turn) * px + Math.cos(turn) * pz], r);
  m.add(box(w, h, d, 0.012, 1), tone, at(0, h / 2, 0));
  m.add(roof(w + 0.05, w * 0.34, d + 0.06), top, at(0, h, 0));
  const rows = Math.max(1, Math.floor(h / 0.17));
  for (let r = 0; r < rows; r++) for (const k of [-1, 1]) for (const f of [-1, 1]) m.add(box(0.05, 0.07, 0.012, 0.004, 1), "lamp", at(k * w * 0.23, 0.1 + r * 0.16, f * (d / 2 + 0.002)));
};
const TOWN = (m, x, z, y, list) => list.forEach(([dx, dz, w, h, tone, turn, top]) => HOUSE(m, x + dx, y, z + dz, w, h, w * 0.9, tone, turn, top));

const outline = SICILY.home.split("M").filter(Boolean).map((r) => r.replace("Z", "").split("L").map((p) => p.trim().split(/[\s,]+/).map(Number)))
  .filter((r) => r.length > 8).map((r) => ({ r, x: r.reduce((s, p) => s + p[0], 0) / r.length })).sort((a, b) => Math.abs(a.x - 200) - Math.abs(b.x - 200))[0].r;
const spot = ({ x, y }) => [(x - 195) / 46, (y - 150) / 46];
const LAND = 0.34;
export const STOPS = SICILY.stops.map((s) => ({ ...s, at: [spot(s)[0], LAND, spot(s)[1]] }));
const inland = [[107, 97], [168, 106], [282, 124], [276, 206]].map(([x, y]) => spot({ x, y }));
export const WAY = [];
inland.slice(1).forEach((b, i) => {
  const a = inland[i];
  const c = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * [0.05, -0.34, 0.22][i], (a[1] + b[1]) / 2 + (b[0] - a[0]) * [0.05, -0.06, 0.1][i]];
  for (let k = 0; k <= 24; k++) { const t = k / 24; WAY.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], LAND + 0.02, (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]); }
});
export const along = (k) => { const f = clamp(k) * (WAY.length - 1); const i = Math.min(WAY.length - 2, Math.floor(f)); return WAY[i].map((v, j) => mix(v, WAY[i + 1][j], f - i)); };

export function island() {
  const pts = outline.map(([x, y]) => spot({ x, y }));
  const swell = (k) => { const [cx, cz] = [0.12, 0.05]; return pts.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz); return [x + ((x - cx) / l) * k, z + ((z - cz) / l) * k]; }); };
  const m = mould();
  m.add(slab(swell(0.27), -0.3, 0.045, 0.02), "shallow");
  m.add(slab(swell(0.1), -0.3, 0.15, 0.06), "sand");
  m.add(slab(pts, 0, LAND, 0.05), "grass");
  const etna = spot({ x: 257, y: 140 });
  const cone = [[1.02, 0], [0.8, 0.16], [0.55, 0.44], [0.34, 0.78], [0.2, 1.04], [0.17, 1.08], [0.12, 1.02], [0, 0.98]];
  m.add(lathe(cone, 34, true), "rock", place([etna[0], LAND - 0.02, etna[1]]));
  m.add(lathe([[0.42, 0.66], [0.345, 0.79], [0.21, 1.05], [0.17, 1.095], [0.13, 1.04]], 34, true), "white", place([etna[0], LAND - 0.02, etna[1]]));
  [[-1.3, 0.25, 0.62, 0.24], [-0.4, 0.42, 0.75, 0.3], [0.35, 0.55, 0.6, 0.24], [-2.3, 0.1, 0.5, 0.2], [0.9, 1.05, 0.45, 0.2]].forEach(([x, z, r, h]) => m.add(ball(1, 22), "meadow", place([x, LAND - 0.03, z], [0, 0, 0], [r, h, r * 0.8])));
  const [pal, cef, tao, syr] = STOPS.map((s) => s.at);
  TOWN(m, pal[0] - 0.12, pal[2] + 0.2, LAND, [[-0.34, 0.02, 0.24, 0.34, "white", 0.1], [-0.06, 0.14, 0.26, 0.24, "sand", 0], [0.2, 0.02, 0.2, 0.44, "rose", -0.1], [-0.42, 0.34, 0.22, 0.22, "rose", 0.2], [0.34, 0.26, 0.22, 0.24, "white", 0.1], [-0.68, 0.18, 0.22, 0.26, "sand", 0.3]]);
  TOWN(m, cef[0], cef[2] + 0.18, LAND, [[-0.2, 0.05, 0.2, 0.24, "sand", 0], [0.06, 0.1, 0.2, 0.3, "white", 0.2], [0.28, 0.12, 0.18, 0.22, "rose", 0]]);
  TOWN(m, tao[0] - 0.14, tao[2] - 0.05, LAND, [[-0.1, -0.2, 0.2, 0.28, "white", 0.4], [0.02, 0.08, 0.18, 0.22, "rose", 0.6]]);
  TOWN(m, syr[0] - 0.2, syr[2], LAND, [[-0.22, -0.12, 0.22, 0.28, "sand", 0.5], [0.02, -0.02, 0.2, 0.36, "white", 0.3], [-0.12, 0.22, 0.2, 0.24, "rose", 0.6]]);
  [[-2.95, -0.62], [-2.7, -0.3], [-1.75, 0.72], [-1.5, 0.95], [-1.0, 0.86], [-0.2, 1.02], [0.1, 0.95], [0.55, 1.32], [1.05, 1.52], [1.5, 1.35], [-0.75, -0.42], [0.25, -0.62], [0.6, -0.72], [-1.62, -0.62]].forEach(([x, z], i) => TREE(m, x, LAND - 0.01, z, 0.75 + (i % 3) * 0.16, i % 2));
  const lamp = [syr[0] - 0.12, syr[2] + 0.5];
  m.add(tin(0.07, 0.05, 0.42, 16), "white", place([lamp[0], LAND, lamp[1]]));
  m.add(tin(0.06, 0.06, 0.09, 16), "lamp", place([lamp[0], LAND + 0.42, lamp[1]]));
  m.add(tin(0.075, 0, 0.09, 16), "brick", place([lamp[0], LAND + 0.51, lamp[1]]));
  const road = mould();
  for (let i = 0; i < WAY.length - 1; i += 2) {
    const [a, b] = [WAY[i], WAY[i + 1]];
    road.add(box(0.1, 0.02, 0.045, 0.008, 1), "ink", place([(a[0] + b[0]) / 2, LAND + 0.012, (a[2] + b[2]) / 2], [0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0]), i / WAY.length);
  }
  const line = node(road.done(), { reveal: 0 });
  const puffs = [0, 1, 2, 3].map(() => node(mould().add(ball(0.17, 14), "white").done()));
  const pins = STOPS.map((s) => node(mould().add(lathe([[0, 0], [0.05, 0.13], [0.13, 0.27], [0.145, 0.36], [0.11, 0.45], [0, 0.5]], 20, true), "pen").add(ball(0.066, 14), "white", place([0, 0.36, 0.1])).done(), { pos: [...s.at] }));
  const bus = node(mould().add(box(0.34, 0.15, 0.17, 0.04), "gold", place([0, 0.12, 0])).add(box(0.27, 0.075, 0.176, 0.02), "ink", place([0.01, 0.145, 0])).add(box(0.32, 0.03, 0.15, 0.015), "white", place([0, 0.2, 0])).add(ball(0.042, 10), "ink", place([0.1, 0.04, 0.075])).add(ball(0.042, 10), "ink", place([-0.1, 0.04, 0.075])).add(ball(0.042, 10), "ink", place([0.1, 0.04, -0.075])).add(ball(0.042, 10), "ink", place([-0.1, 0.04, -0.075])).done(), { size: 1.1 });
  const root = group([node(m.done()), line, ...puffs, ...pins, bus]);
  return {
    root, pins,
    step(t, k = 1) {
      line.reveal = k * 1.02 + (k > 0 ? 0.001 : -1);
      puffs.forEach((p, i) => { const u = (t * 0.16 + i / 4) % 1; p.pos = [etna[0] + u * 0.34 + Math.sin(u * 6 + i) * 0.04, 1.42 + u * 0.95, etna[1] - u * 0.2]; p.size = Math.sin(Math.min(1, u * 1.15) * Math.PI) * (0.6 + u * 1.3) + 0.001; });
      const legs = [0, 1 / 3, 2 / 3, 1];
      pins.forEach((p, i) => { p.size = spring(clamp((k - legs[i] + 0.04) * 6)) * 1.15 + 0.001; });
      const [a, b] = [along(k - 0.004), along(k + 0.004)];
      bus.pos = along(k);
      bus.rot = [0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0];
    },
  };
}

export function boat() {
  const m = mould();
  m.add(slab([[-0.42, -0.1], [-0.4, 0.1], [0.12, 0.16], [0.5, 0], [0.12, -0.16]], -0.04, 0.12, 0.02), "deep");
  m.add(slab([[-0.36, -0.07], [-0.34, 0.07], [0.1, 0.11], [0.38, 0], [0.1, -0.11]], 0.12, 0.14, 0.01), "wood");
  m.add(tin(0.014, 0.012, 0.95, 8), "wood", place([0.05, 0.12, 0]));
  m.add(slab([[0.02, 0.2], [-0.42, 0.22], [0.02, 0.98]], -0.012, 0.012, 0.006), "white", place([0, 0, 0.012], [-Math.PI / 2, 0, 0]));
  m.add(slab([[0.09, 0.22], [0.42, 0.2], [0.09, 0.8]], -0.012, 0.012, 0.006), "brick", place([0, 0, -0.012], [-Math.PI / 2, 0, 0]));
  return node(m.done());
}

export function ballot() {
  const lift = [1.25, 0.85, 0.5];
  const bases = [["grass", "green"], ["rose", "red"], ["sand", "pen"]].map(([tone], i) => {
    const m = mould().add(puck(0.98, 1.7, 0.07, 44), "white", place([0, -1.7, 0])).add(puck(0.9, 0.09, 0.04, 44), tone, place([0, -0.02, 0]));
    if (i === 0) m.add(lathe([[0.42, 0], [0.28, 0.2], [0.14, 0.5], [0.09, 0.52], [0, 0.48]], 28, true), "rock", place([0, 0.07, -0.36], [0, 0, 0], [1.15, 1.7, 1.15])).add(lathe([[0.2, 0.37], [0.14, 0.5], [0.09, 0.53], [0.05, 0.5]], 28, true), "white", place([0, 0.07, -0.36], [0, 0, 0], [1.15, 1.7, 1.15]));
    if (i === 1) { TOWN(m, 0, -0.42, 0.07, [[-0.24, 0, 0.24, 0.3, "white", 0.1], [0.02, -0.04, 0.24, 0.46, "sand", 0], [0.28, 0.04, 0.22, 0.26, "sky", -0.1]]); }
    if (i === 2) { TREE(m, -0.28, 0.07, -0.42, 1.1, 1); TREE(m, 0.3, 0.07, -0.42, 1.2, 0); HOUSE(m, 0.02, 0.07, -0.5, 0.26, 0.26, 0.24, "white"); }
    return node(m.done(), { pos: [[0, 0, -0.1], [-2.15, 0, 0.35], [2.15, 0, 0.45]][i] });
  });
  const people = CREW.map(pawn);
  const picks = [[1, 0, 0.35], [0, 0, 0.42], [1, 1, 0.35], [0, 1, 0.42], [0, 2, 0.42], [2, 0, 0.4]];
  const seat = (i, high) => { const [b, n, z] = picks[i]; const c = bases[b].pos; return [c[0] + (b === 0 ? (n - 1) * 0.42 : (n - 0.5) * (b === 1 ? 0.5 : 0)), high + 0.07, c[2] + z]; };
  const root = group([...bases, ...people]);
  return {
    root, tops: bases,
    step(t) {
      const landed = people.map((_, i) => beat(t, 0.5 + i * 0.42, 0.7));
      bases.forEach((b, i) => {
        const mine = picks.map((p, n) => (p[0] === i ? landed[n] : 0));
        const share = mine.reduce((s, k) => s + spring(clamp((k - 0.85) * 6.6)), 0) / mine.filter((_, n) => picks[n][0] === i).length;
        b.pos[1] = 0.22 + lift[i] * share;
      });
      people.forEach((p, i) => {
        const to = seat(i, bases[picks[i][0]].pos[1]);
        const from = [-1.9 + i * 0.76, 0.08, 2.5];
        const k = landed[i];
        p.pos = arcs(from, to, k, 1.5);
        const hop = k >= 1 && picks[i][0] === 0 ? Math.max(0, Math.sin(t * 5 - i * 0.7)) * 0.13 : 0;
        p.pos[1] += hop;
        p.size = [1.25, 1.25 * (1 + Math.sin(k * Math.PI) * 0.16), 1.25];
      });
    },
  };
}

export function calendar() {
  const atlas = picture(896, 768, (g) => HEAT.forEach((_, i) => text(g, String(i + 1), (i % 7) * 128 + 64, Math.floor(i / 7) * 128 + 90, face(66, 700), HEAT[i] === 6 ? "sheet" : "ink", "center")));
  const W = 0.62;
  const cells = HEAT.map((h, i) => {
    const [c, r] = [i % 7, Math.floor(i / 7)];
    const [day, week] = [(i + 2) % 7, Math.floor((i + 2) / 7)];
    const pick = h === 6;
    const tone = pick ? "leaf" : h >= 4 ? "meadow" : h === 3 ? "sand" : "rose";
    const m = mould().add(box(W, 1.4, W, 0.07), tone, place([0, -0.7, 0]));
    m.add(panel(W * 0.86, W * 0.86, 1, [c / 7, 1 - (r + 1) / 6, (c + 1) / 7, 1 - r / 6]), tone, place([0, 0.004, 0], [-Math.PI / 2, 0, 0]));
    return { n: node(m.done(), { pos: [(day - 3) * 0.7, 0, (week - 2) * 0.7], pic: atlas }), h, i, day, week, pick };
  });
  const people = CREW.map(pawn);
  const root = group([...cells.map((c) => c.n), ...people]);
  return {
    root,
    step(t) {
      cells.forEach((c) => {
        const k = spring(beat(t, 0.15 + c.day * 0.07 + c.week * 0.09, 1.1));
        const up = c.pick ? spring(beat(t, 1.7 + (c.i - 11) * 0.08, 0.9)) * 0.42 : 0;
        c.n.pos[1] = 0.1 + (c.h / 6) * 0.62 * k + up;
      });
      people.forEach((p, i) => {
        const cell = cells[12 + i].n;
        const k = beat(t, 2.3 + i * 0.13, 0.75);
        p.pos = arcs([(i - 2.5) * 0.8, 0.1, 2.6], cell.pos, k, 1.3);
        p.size = 1.15;
        if (k >= 1) p.pos[1] += Math.max(0, Math.sin(t * 5 - i * 0.6)) * 0.1;
      });
    },
  };
}

export function money() {
  const pound = picture(128, 128, (g) => text(g, "£", 64, 92, face(86, 800), "ink", "center"));
  const coin = mould().add(puck(0.4, 0.13, 0.035, 34), "gold").add(ring(0.31, 0.018, 34), "wood", place([0, 0.13, 0], [Math.PI / 2, 0, 0])).add(panel(0.44, 0.44), "gold", place([0, 0.134, 0], [-Math.PI / 2, 0, 0])).done();
  const coins = Array.from({ length: 12 }, () => node(coin, { pic: pound }));
  const people = CREW.map((tone, i) => { const p = pawn(tone); p.pos = seat(i, 1.45); p.size = 1.7; return p; });
  function seat(i, z) { const a = Math.PI * (0.06 + (i / 5) * 0.88); return [-Math.cos(a) * 2.35, 0, 0.75 - Math.sin(a) * z * 1.12]; }
  const tray = node(mould().add(puck(3.1, 0.22, 0.09, 64), "white", place([0, -0.23, 0], [0, 0, 0], [1, 1, 0.74])).add(puck(2.95, 0.06, 0.03, 64), "rose", place([0, -0.05, 0], [0, 0, 0], [1, 1, 0.74])).done());
  const root = group([tray, ...coins, ...people]);
  return {
    root,
    step(t) {
      coins.forEach((c, i) => {
        const who = i % 6;
        const level = Math.floor(i / 6);
        const k = ease(beat(t, 0.9 + (11 - i) * 0.12, 0.7));
        const s = seat(who, 0.62);
        const drop = beat(t, i * 0.05, 0.4);
        c.pos = arcs([Math.sin(i * 2.1) * 0.05, 0.01 + i * 0.135, 0.75 + Math.cos(i * 1.7) * 0.05], [s[0] * 0.82, 0.01 + level * 0.135, s[2] + 0.28], k, 1.1);
        c.pos[1] += (1 - drop) ** 2 * 3;
        c.rot = [Math.sin(k * Math.PI) * 0.5, k * TAU, k > 0 && k < 1 ? k * TAU : 0];
      });
      people.forEach((p, i) => { p.pos[1] = 0.01 + Math.max(0, Math.sin(clamp((t - 2.5 - i * 0.1) / 0.5) * Math.PI)) * 0.3; });
    },
  };
}

const THINGS = {
  camera: () => mould().add(box(0.62, 0.4, 0.24, 0.06), "ink").add(box(0.2, 0.1, 0.18, 0.03), "ink", place([0, 0.23, 0])).add(box(0.64, 0.14, 0.25, 0.03), "white", place([0, -0.05, 0])).add(tin(0.17, 0.16, 0.16, 26), "deep", place([0, -0.02, 0.1], [Math.PI / 2, 0, 0])).add(ball(0.12, 18), "sky", place([0, -0.02, 0.24], [0, 0, 0], [1, 1, 0.35])).add(tin(0.05, 0.05, 0.05, 14), "brick", place([0.22, 0.2, 0])).done(),
  cream: () => mould().add(box(0.3, 0.52, 0.17, 0.08), "gold").add(tin(0.1, 0.09, 0.13, 20), "white", place([0, 0.25, 0])).add(box(0.31, 0.2, 0.178, 0.02), "white", place([0, -0.04, 0])).add(ball(0.07, 14), "brick", place([0, -0.04, 0.085], [0, 0, 0], [1, 1, 0.2])).done(),
  speaker: () => mould().add(box(0.44, 0.66, 0.36, 0.1), "brick").add(tin(0.155, 0.155, 0.02, 26), "ink", place([0, -0.12, 0.175], [Math.PI / 2, 0, 0])).add(ball(0.07, 14), "rose", place([0, -0.12, 0.2], [0, 0, 0], [1, 1, 0.4])).add(tin(0.075, 0.075, 0.02, 22), "ink", place([0, 0.17, 0.175], [Math.PI / 2, 0, 0])).add(ring(0.16, 0.022, 18, 0.5), "ink", place([0, 0.3, 0])).done(),
  aid: () => mould().add(box(0.58, 0.42, 0.24, 0.07), "white").add(box(0.24, 0.075, 0.02, 0.01, 1), "rust", place([0, 0, 0.12])).add(box(0.075, 0.24, 0.02, 0.01, 1), "rust", place([0, 0, 0.12])).add(ring(0.1, 0.022, 16, 0.5), "rust", place([0, 0.2, 0])).done(),
  hat: () => mould().add(puck(0.44, 0.035, 0.015, 40), "sand").add(lathe([[0.25, 0.02], [0.24, 0.13], [0.2, 0.21], [0.1, 0.25], [0, 0.255]], 30, true), "sand").add(tin(0.254, 0.247, 0.06, 30), "pen", place([0, 0.03, 0])).done(),
  shades: () => mould().add(ring(0.15, 0.03, 26), "ink", place([-0.2, 0, 0])).add(ring(0.15, 0.03, 26), "ink", place([0.2, 0, 0])).add(tin(0.14, 0.14, 0.015, 24), "pen", place([-0.2, 0, -0.01], [Math.PI / 2, 0, 0])).add(tin(0.14, 0.14, 0.015, 24), "pen", place([0.2, 0, -0.01], [Math.PI / 2, 0, 0])).add(box(0.12, 0.035, 0.035, 0.015, 1), "ink", place([0, 0.04, 0])).add(box(0.03, 0.035, 0.42, 0.012, 1), "ink", place([-0.355, 0.04, -0.2])).add(box(0.03, 0.035, 0.42, 0.012, 1), "ink", place([0.355, 0.04, -0.2])).done(),
};
export const thing = (name) => node(THINGS[name]());

export function suitcase(label = null) {
  const [W, H, D] = [2.7, 0.62, 1.8];
  const shell = (tone, inner) => {
    const m = mould();
    m.add(box(W, 0.1, D, 0.05), tone, place([0, 0.05, 0]));
    [[0, D / 2 - 0.05, W, 0.1], [0, -D / 2 + 0.05, W, 0.1], [W / 2 - 0.05, 0, 0.1, D], [-W / 2 + 0.05, 0, 0.1, D]].forEach(([x, z, w, d]) => m.add(box(w, H, d, 0.05), tone, place([x, H / 2, z])));
    m.add(box(W - 0.18, 0.02, D - 0.18, 0.01, 1), inner, place([0, 0.11, 0]));
    [-0.72, 0.72].forEach((x) => { m.add(box(0.16, 0.03, D + 0.02, 0.012, 1), "wood", place([x, -0.005, 0])); [1, -1].forEach((s) => m.add(box(0.16, H - 0.04, 0.03, 0.012, 1), "wood", place([x, H / 2, s * (D / 2 + 0.004)]))); });
    return m;
  };
  const base = shell("pen", "rose");
  base.add(ring(0.24, 0.045, 20, 0.5), "ink", place([0, H - 0.18, D / 2 + 0.02], [Math.PI / 2 + 0.5, 0, 0]));
  [-0.95, 0.95].forEach((x) => base.add(box(0.2, 0.12, 0.05, 0.02), "gold", place([x, H - 0.04, D / 2 + 0.03])));
  const top = shell("pen", "rose");
  const patch = picture(256, 256, (g) => { g.fillStyle = hue("mint"); g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = hue("ink"); g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); text(g, "Sicily", 128, 148, face(62), "ink", "center"); });
  const lid = group([node(top.done(), { pos: [0, -H, -D / 2] }), node(mould().add(panel(0.72, 0.72), "pen", place([-0.02, -H - 0.018, -D / 2], [Math.PI / 2, 0, 0.25])).done(), { pic: patch })], { pos: [0, H, -D / 2] });
  const names = ["camera", "cream", "speaker", "aid", "hat", "shades"];
  const bed = [[-0.82, 0.36, 0.38], [0.08, 0.3, 0.46], [0.82, 0.32, 0.4], [-0.78, 0.34, -0.42], [0.1, 0.32, -0.36], [0.86, 0.3, -0.42]];
  const lie = [[-1.2, 0.2, 0], [-1.45, 0.3, 0.1], [-1.4, -0.25, 0], [-1.3, 0.1, 0], [-0.1, 0.3, 0], [-1.2, -0.3, 0]];
  const things = names.map(thing);
  things.forEach((n) => { n.size = 1.18; });
  const tag = label && node(mould().add(box(0.95, 0.48, 0.05, 0.04), "paper").add(panel(0.9, 0.42), "paper", place([0, 0, 0.028])).done(), { pic: label, pos: [0.42, H - 0.42, D / 2 + 0.22], rot: [-0.12, 0, -0.1] });
  const root = group([node(base.done()), lid, ...things, ...(tag ? [tag] : [])]);
  return {
    root, things, tag,
    pose(open, packed, t, spreadOut) {
      lid.rot = [Math.PI - open * 1.95, 0, 0];
      things.forEach((n, i) => {
        const k = packed(i);
        const out = spreadOut(i, t);
        n.pos = arcs(out, bed[i], ease(k), 0.7 * (1 - k));
        n.rot = lie[i].map((v, a) => mix([0.25 * Math.sin(t * 0.9 + i), t * 0.35 + i, 0.2 * Math.cos(t * 0.8 + i * 2)][a] % TAU, v, ease(k)));
      });
    },
  };
}

export function notebook() {
  const lines = [["Where to eat", 0], ["Ballarò market. Go hungry.", 1], ["Arancine by the station", 2], ["Granita before the boat", 3], ["Sunset table, Ortigia", 4]];
  let written = 1;
  const right = picture(640, 860, (g, w) => {
    g.strokeStyle = hue("line");
    g.lineWidth = 2;
    for (let y = 200; y < 820; y += 96) { g.beginPath(); g.moveTo(50, y); g.lineTo(w - 40, y); g.stroke(); }
    const total = lines.reduce((s, [l]) => s + l.length, 0) * written;
    let used = 0;
    lines.forEach(([l, i]) => { const n = Math.round(clamp(total - used, 0, l.length)); used += l.length; text(g, l.slice(0, n), 52, i ? 100 + i * 96 * 1.0 + 84 : 104, face(i ? 42 : 66, i ? 600 : 800), i === 2 ? "red" : i === 4 ? "pen" : "ink"); });
  });
  const left = picture(640, 860, (g) => {
    text(g, "House rules", 52, 104, face(66), "ink");
    ["Beach before lunch", "Sam drives", "Kit finds the wifi", "Last one up makes coffee"].forEach((l, i) => { g.fillStyle = hue("mint"); g.fillRect(52, 160 + i * 96, 30, 30); text(g, l, 100, 188 + i * 96, face(40, 600), "ink"); });
  });
  const [W, H] = [1.72, 2.3];
  const cover = (s) => node(mould().add(box(W + 0.08, H + 0.12, 0.07, 0.03), "rust", place([s * (W / 2 + 0.03), 0, -0.05])).add(box(W, H, 0.13, 0.03), "paper", place([s * W / 2, 0, 0.05])).add(panel(W * 0.98, H * 0.98), "paper", place([s * W / 2, 0, 0.117])).done(), { pic: s > 0 ? right : left });
  const spine = mould();
  for (let i = 0; i < 9; i++) spine.add(ring(0.1, 0.02, 16), "ink", place([0, -0.95 + i * 0.238, 0.07], [Math.PI / 2, 0, 0]));
  const pencil = node(mould().add(tin(0.05, 0.05, 1, 6), "gold", place([0, 0.16, 0])).add(tin(0, 0.05, 0.16, 6), "sand").add(tin(0, 0.018, 0.055, 6), "ink").add(tin(0.052, 0.052, 0.08, 12), "white", place([0, 1.12, 0])).add(tin(0.05, 0.045, 0.1, 12), "brick", place([0, 1.2, 0])).done());
  const leaf = node(mould().add(panel(W * 0.96, H * 0.96, 10), "paper", place([W / 2, 0, 0])).done(), { pos: [0, 0, 0.13], off: true });
  const [a, b] = [cover(-1), cover(1)];
  const root = group([a, b, node(spine.done()), pencil, leaf]);
  let last = -1;
  return {
    root,
    step(t) {
      const open = spring(beat(t, 0.1, 1.1));
      a.rot = [0, mix(Math.PI * 0.96, 0.12, open), 0];
      b.rot = [0, -0.12 * open, 0];
      const flip = beat(t, 0.7, 0.9);
      leaf.off = flip <= 0 || flip >= 1;
      leaf.rot = [0, -Math.PI * ease(flip), 0];
      const k = beat(t, 1.7, 4.4);
      if (Math.abs(k - last) > 0.012 || (k === 1 && last !== 1)) { written = k; last = k; right.refresh(); }
      const total = lines.reduce((s, [l]) => s + l.length, 0) * k;
      let [used, row, col] = [0, 0, 0];
      lines.forEach(([l], i) => { if (total >= used) { row = i; col = clamp(total - used, 0, l.length); } used += l.length; });
      const size = row ? 0.052 : 0.087;
      const busy = k > 0 && k < 1;
      const to = busy ? [0.14 + col * size, H / 2 - (row ? 0.5 + row * 0.257 : 0.28), 0.14 + Math.abs(Math.sin(t * 16)) * 0.03] : [1.95, -0.85, 0.12 + Math.sin(t * 1.4) * 0.04];
      pencil.pos = pencil.pos.map((v, i) => mix(v, to[i], busy ? 0.3 : 0.08));
      pencil.rot = [0.75, 0, busy ? -0.5 + Math.sin(t * 16) * 0.05 : mix(pencil.rot[2], 0.12, 0.08)];
    },
  };
}

export function passes() {
  const front = picture(900, 380, (g, w, h) => {
    g.fillStyle = hue("wash");
    g.fillRect(0, 0, w, 74);
    text(g, "Boarding pass", 34, 51, face(36, 700), "ink");
    text(g, "LGW", 34, 200, face(118), "ink");
    text(g, "PMO", 372, 200, face(118), "ink");
    text(g, "Gatwick", 38, 246, face(30, 600), "soft");
    text(g, "Palermo", 376, 246, face(30, 600), "soft");
    text(g, "Sun 12 Sep", 38, 326, face(38, 700), "ink");
    text(g, "Seat 14A", 376, 326, face(38, 700), "ink");
    g.setLineDash([12, 10]);
    g.strokeStyle = hue("line");
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(672, 0); g.lineTo(672, h); g.stroke();
    g.setLineDash([]);
    g.fillStyle = hue("ink");
    for (let i = 0, x = 712; x < 862; i++) { const b = 3 + ((i * 7) % 5) * 2; g.fillRect(x, 104, b, 236); x += b + 4 + ((i * 5) % 3) * 2; }
    g.strokeStyle = hue("pen");
    g.lineWidth = 7;
    g.beginPath(); g.moveTo(294, 160); g.lineTo(350, 160); g.moveTo(334, 144); g.lineTo(352, 160); g.lineTo(334, 176); g.stroke();
  });
  const cards = CREW.map((tone, i) => node(mould().add(box(2.7, 1.14, 0.045, 0.02), i === 5 ? "white" : tone).add(panel(2.64, 1.08), "white", place([0, 0, 0.0245])).done(), { pic: front }));
  const root = group(cards);
  return {
    root,
    step(t) {
      const k = spring(beat(t, 0.25, 1.3));
      cards.forEach((c, i) => {
        const s = i - 2.5;
        c.pos = [mix(0, s * 0.24, k), mix(0, 0.34 - i * 0.15, k) + Math.sin(t * 1.1 + i * 0.5) * 0.035, mix(i * 0.05, i * 0.2, k)];
        c.rot = [0, 0, mix(0, -s * 0.13, k)];
      });
    },
  };
}

export function banner(pic) {
  const cloth = node(mould().add(panel(4.2, 0.86, 36), "white").done(), { pic, kind: 2 });
  const rope = node(mould().add(box(0.9, 0.018, 0.018, 0.005, 1), "ink").done());
  const jet = plane();
  jet.pos = [3.6, 0, 0];
  rope.pos = [2.4, 0.02, 0];
  return group([jet, rope, cloth]);
}
export { HUES, hue, face as lettering, text as write };
