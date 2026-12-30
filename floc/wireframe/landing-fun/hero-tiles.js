import { $, $$, clamp, every, ico, inOut, mix, narrow, on, pointer, still } from "./kit.js";
import { SICILY } from "./maps.js";

const [COLS, ROWS] = [46, 24];
const SCENES = [
  { tab: "Where", icon: "pin", tone: "yellow", say: "Sicily, 3 votes" },
  { tab: "When", icon: "dates", tone: "blue", say: "12 – 19 Sep, all 6 free" },
  { tab: "The route", icon: "flight", tone: "green", say: "4 stops, 7 nights" },
  { tab: "Money", icon: "money", tone: "green", say: "£200.00 each" },
  { tab: "Packing", icon: "packing", tone: "red", say: "3 shared things claimed" },
];
const PAIRS = {
  yellow: ["--pastel-yellow-edge", "--pastel-yellow-ink"], blue: ["--pastel-blue-edge", "--pastel-blue-ink"], green: ["--pastel-green-edge", "--pastel-green-ink"], red: ["--pastel-red-edge", "--pastel-red-ink"],
  looseYellow: ["--pastel-yellow", "--pastel-yellow-edge"], looseBlue: ["--pastel-blue", "--pastel-blue-edge"], looseGreen: ["--pastel-green", "--pastel-green-edge"], looseRed: ["--pastel-red", "--pastel-red-edge"],
  greenInk: ["--pastel-green-ink", "--pastel-green-edge"], yellowInk: ["--pastel-yellow-ink", "--pastel-yellow-edge"], redInk: ["--pastel-red-ink", "--pastel-red-edge"], pen: ["--pen", "--pen-2"], blueInk: ["--pastel-blue-ink", "--pastel-blue-edge"],
};
const LOOSE = ["looseYellow", "looseBlue", "looseGreen", "looseRed"];

const cells = (test) => {
  const out = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const c = test(x, y); if (c) out.push({ x: x - COLS / 2 + 0.5, y: y - ROWS / 2 + 0.5, c }); }
  return out;
};
function painted(draw) {
  const g = Object.assign(document.createElement("canvas"), { width: COLS * 4, height: ROWS * 4 }).getContext("2d", { willReadFrequently: true });
  g.scale(4, 4);
  draw(g);
  const d = g.getImageData(0, 0, COLS * 4, ROWS * 4).data;
  return (x, y) => {
    let sum = 0;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) sum += d[((y * 4 + j) * COLS * 4 + x * 4 + i) * 4 + 3];
    return sum / 4080 > 0.5;
  };
}
const pin = () => cells((x, y) => {
  const [dx, dy] = [x - 22.5, y - 9];
  const r = Math.hypot(dx, dy);
  if (r < 3.6) return null;
  if (r < 9.3) return r < 5.2 ? "yellowInk" : "yellow";
  return dy > 4 && Math.abs(dx) < (23.2 - y) * 0.62 ? "yellow" : null;
});
const calendar = () => cells((x, y) => {
  const [cx, cy] = [x - 5, y - 1];
  if (cx < 0 || cx > 34 || cy < 0 || cy > 21) return null;
  if (cy < 2) return "blueInk";
  const [col, row] = [Math.floor(cx / 5), Math.floor((cy - 3) / 4)];
  if (cy < 3 || row > 4 || cx % 5 === 4 || (cy - 3) % 4 === 3) return null;
  const day = row * 7 + col - 1;
  if (day < 1 || day > 30) return null;
  return day >= 12 && day <= 19 ? "greenInk" : "blue";
});
const island = () => {
  const k = 0.112;
  const at = (s) => ({ x: s.x * k + 4, y: s.y * k - 5.4 });
  const land = painted((g) => { g.translate(4, -5.4); g.scale(k, k); g.fill(new Path2D(SICILY.home)); });
  const stops = SICILY.stops.map(at);
  const near = (x, y) => stops.some((s) => Math.abs(s.x - x - 0.5) < 1 && Math.abs(s.y - y - 0.5) < 1);
  const onLine = (x, y) => stops.slice(1).some((b, i) => { const a = stops[i]; const l = Math.hypot(b.x - a.x, b.y - a.y); const t = clamp(((x + 0.5 - a.x) * (b.x - a.x) + (y + 0.5 - a.y) * (b.y - a.y)) / l ** 2); return Math.hypot(a.x + (b.x - a.x) * t - x - 0.5, a.y + (b.y - a.y) * t - y - 0.5) < 0.52; });
  return cells((x, y) => near(x, y) ? "pen" : onLine(x, y) ? "greenInk" : land(x, y) ? "green" : null);
};
const pounds = () => {
  const ink = painted((g) => { g.font = "800 22px 'Red Hat Display'"; g.textAlign = "center"; g.translate(COLS / 2, 19.6); g.scale(44 / g.measureText("£200").width, 1); g.lineWidth = 0.5; g.fillText("£200", 0, 0); g.strokeText("£200", 0, 0); });
  return cells((x, y) => ink(x, y) ? "greenInk" : null);
};
const bag = () => cells((x, y) => {
  const handle = y >= 1 && y < 5 && x >= 17 && x < 29;
  if (handle) return y < 3 || x < 19 || x >= 27 ? "redInk" : null;
  if (y < 5 || y > 21 || x < 8 || x > 37) return null;
  if ((y === 5 || y === 21) && (x === 8 || x === 37)) return null;
  if (x === 13 || x === 14 || x === 31 || x === 32) return "redInk";
  return y > 11 && y < 15 && x > 20 && x < 25 ? "redInk" : "red";
});

function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

function tileSet() {
  const forms = [pin(), calendar(), island(), pounds(), bag()];
  const count = Math.max(...forms.map((f) => f.length)) + 46;
  const rand = rng(77);
  const mixUp = (list) => list.map((v) => [rand(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  const seats = forms.map((f) => mixUp([...f, ...Array(count - f.length).fill(null)]));
  return Array.from({ length: count }, (_, i) => ({
    seats: seats.map((s) => s[i]), loose: LOOSE[i % 4],
    cloud: { a: rand() * Math.PI * 2, r: 0.62 + rand() * 0.6, y: rand() - 0.5, z: rand() * 2 - 1 },
    spin: { x: rand() * 6, y: rand() * 6, vx: 0.3 + rand() * 0.8, vy: 0.3 + rand() * 0.8 },
    wait: rand(), px: 0, py: 0,
  }));
}

function painter(canvas) {
  const g = canvas.getContext("2d");
  let ink = {};
  const read = () => { const s = getComputedStyle(canvas); ink = Object.fromEntries(Object.entries(PAIRS).map(([k, v]) => [k, v.map((n) => s.getPropertyValue(n).trim())])); };
  read();
  new MutationObserver(read).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const poly = (pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); };
  return {
    size() {
      const dpr = Math.min(devicePixelRatio, 2);
      const [w, h] = [canvas.clientWidth, canvas.clientHeight];
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) [canvas.width, canvas.height] = [Math.round(w * dpr), Math.round(h * dpr)];
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      return [w, h];
    },
    tile(t, size, cam) {
      const [cx, sx, cy, sy] = [Math.cos(t.rx), Math.sin(t.rx), Math.cos(t.ry), Math.sin(t.ry)];
      const point = (x, y, z) => {
        const [y1, z1] = [y * cx - z * sx, y * sx + z * cx];
        const [x2, z2] = [x * cy + z1 * sy, -x * sy + z1 * cy];
        const f = cam.d / (cam.d - (t.z + z2));
        return [cam.x + (t.x + x2) * f, cam.y + (t.y + y1) * f];
      };
      const [s, d] = [size / 2, size * 0.3];
      const ring = (z) => [[-s, -s], [s, -s], [s, s], [-s, s]].map(([x, y]) => point(x, y, z));
      const [front, back] = [ring(d), ring(-d)];
      const turn = (p) => (p[1][0] - p[0][0]) * (p[2][1] - p[1][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[1][0]) > 0;
      const [face, edge] = ink[t.c];
      for (let i = 0; i < 4; i++) { const side = [front[i], back[i], back[(i + 1) % 4], front[(i + 1) % 4]]; if (!turn(side)) poly(side, edge); }
      if (turn(front)) poly(front, face); else poly(back, face);
    },
  };
}

export const tilesHero = {
  html: () => `<div class="hero-stage tiles-stage" data-stage><canvas class="tiles-canvas" role="img" aria-label="Loose tiles gather into a map pin, a calendar, the island of Sicily, £200 each and a suitcase"></canvas>
    <div class="tiles-tabs" role="group" aria-label="See each part of the trip">${SCENES.map((s, i) => `<button type="button" data-form="${i}" aria-pressed="false"><span class="layer-tile bg-pastel-${s.tone} text-pastel-${s.tone}-ink">${ico(s.icon, 14)}</span><b>${s.tab}</b><span class="nums">${s.say}</span></button>`).join("")}</div></div>`,
  wire(app) {
    const hero = $(".hero-band", app);
    const [stage, canvas, tabs] = [$("[data-stage]", app), $(".tiles-canvas", app), $$("[data-form]", app)];
    hero.prepend(canvas);
    const paint = painter(canvas);
    let tiles = [];
    let [form, was, changed, clockNow] = [0, -1, 0, 0];
    const mouse = { x: -999, y: -999 };
    on(hero, "pointermove", (e) => { const b = canvas.getBoundingClientRect(); [mouse.x, mouse.y] = [e.clientX - b.left, e.clientY - b.top]; });
    on(hero, "pointerleave", () => { mouse.x = -999; });
    const spot = (t, f, clock, w, h, cell) => {
      const seat = f >= 0 ? t.seats[f] : null;
      if (seat) return { x: seat.x * cell, y: seat.y * cell, z: 0, rx: 0, ry: 0, c: seat.c };
      const a = t.cloud.a + clock / 26000;
      const reach = narrow() ? 0.5 : 0.56;
      return { x: Math.cos(a) * w * reach * t.cloud.r, y: t.cloud.y * h * 1.05 - (narrow() ? 90 : 150), z: Math.sin(a) * 200 - 330, rx: t.spin.x + (clock / 1000) * t.spin.vx, ry: t.spin.y + (clock / 1000) * t.spin.vy, c: t.loose };
    };
    const words = $(".hero-ticket", app);
    const draw = (clock, at) => {
      const [w, h] = paint.size();
      const small = narrow();
      const box = stage.getBoundingClientRect();
      const own = canvas.getBoundingClientRect();
      const top = box.top - own.top;
      const text = words.getBoundingClientRect();
      const [tw, th, tx, ty] = [text.width * (small ? 0.62 : 0.4), text.height / 2 + 6, w / 2, text.top - own.top + text.height / 2 + 20];
      const cell = small ? Math.min((w - 16) / COLS, 9) : Math.min((w * 0.56) / COLS, 15.5);
      const cam = { x: w / 2, y: top + (small ? 132 : 232), d: 1300 };
      const sway = still() ? 0.4 : Math.sin(clock / 2100) * 0.44 + at.x * 0.7;
      const nod = still() ? 0.1 : Math.cos(clock / 2700) * 0.1 - at.y * 0.4;
      const list = tiles.map((t) => {
        const u = inOut((clock - changed - t.wait * 700) / 1150);
        const [a, b] = [spot(t, was, clock, w, h, cell), spot(t, form, clock, w, h, cell)];
        const arc = Math.sin(Math.PI * u);
        const o = { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) - arc * 50 * t.wait, z: mix(a.z, b.z, u) + arc * 240 * (t.wait - 0.2), rx: mix(a.rx, b.rx, u), ry: mix(a.ry, b.ry, u), c: u < 0.5 ? a.c : b.c };
        const flip = t.seats[form] && was >= 0 && t.seats[was] ? u * Math.PI * 2 : 0;
        const seated = (t.seats[form] ? u : 0) + (was >= 0 && t.seats[was] ? 1 - u : 0);
        const [sw, nd] = [sway * seated, nod * seated];
        const [x1, z1] = [o.x * Math.cos(sw) + o.z * Math.sin(sw), -o.x * Math.sin(sw) + o.z * Math.cos(sw)];
        const [y2, z2] = [o.y * Math.cos(nd) - z1 * Math.sin(nd), o.y * Math.sin(nd) + z1 * Math.cos(nd)];
        const f = cam.d / (cam.d - z2);
        const [dx, dy] = [cam.x + x1 * f - mouse.x, cam.y + y2 * f - mouse.y];
        const clear = clamp((Math.max(Math.abs(cam.x + x1 * f - tx) - tw, Math.abs(cam.y + y2 * f - ty) - th) + 60) / 60);
        const push = clamp(1 - Math.hypot(dx, dy) / 110) ** 2;
        t.px = mix(t.px, push, 0.16);
        return { x: x1 + dx * t.px * 0.5, y: y2 + dy * t.px * 0.5, z: z2 + t.px * 170, rx: o.rx + nd + t.px * 2, ry: o.ry + sw + flip + t.px * 2, c: o.c, k: mix(clear, 1, clamp(seated)) };
      });
      list.sort((a, b) => a.z - b.z).forEach((t) => t.k > 0.04 && paint.tile(t, cell * 0.9 * t.k, cam));
    };
    const show = (i, clock) => {
      if (i === form && was >= 0) return;
      was = tiles.length && clock ? form : -1;
      if (!clock) was = -1;
      form = i;
      changed = clock;
      tabs.forEach((t, k) => t.setAttribute("aria-pressed", String(k === i)));
    };
    let held = 0;
    tabs.forEach((t, i) => on(t, "click", () => { held = clockNow + 9000; show(i, still() ? 0 : clockNow); if (still()) draw(1e6, { x: 0, y: 0 }); }));
    show(0, 0);
    document.fonts.load("800 21px 'Red Hat Display'", "£200").finally(() => {
      tiles = tileSet();
      if (still()) { draw(1e6, { x: 0, y: 0 }); new ResizeObserver(() => draw(1e6, { x: 0, y: 0 })).observe(canvas); return; }
      let start = null;
      pointer(canvas, (at, clock) => { start ??= clock + 500; if (!changed) changed = start; clockNow = clock; draw(clock, at); });
      every(4300, () => { if (clockNow > held && clockNow > 3000) show((form + 1) % 5, clockNow); });
    });
  },
};
