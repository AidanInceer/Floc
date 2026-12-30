import { TRIPS } from "./maps.js";
import { WORLD } from "./world.js";
import { PLANE_D, clamp, loop, on, still } from "./kit.js";

const RAD = Math.PI / 180;
const LONDON = { lat: 51.5, lng: -0.12 };
const shortest = (d) => (((d % 360) + 540) % 360) - 180;
const facing = (p) => ({ lng: p.lng - 18, lat: clamp(p.lat * 0.75 + 8, -50, 55) });
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const css = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
const unit = ({ lat, lng }) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)];
const RINGS = WORLD.map((r) => Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2], r[i * 2 + 1]]));

function greatCircle(a, b, n = 72) {
  const [p, q] = [unit(a), unit(b)];
  const w = Math.acos(clamp(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const [s0, s1] = [Math.sin((1 - t) * w) / Math.sin(w), Math.sin(t * w) / Math.sin(w)];
    const v = p.map((x, k) => s0 * x + s1 * q[k]);
    return { lat: Math.asin(v[2]) / RAD, lng: Math.atan2(v[1], v[0]) / RAD };
  });
}

const PLACES = TRIPS.map((t) => ({ lat: t.map.stops[0].lat, lng: t.map.stops[0].lng }));
const PATHS = PLACES.map((p) => greatCircle(LONDON, p));
const flightMs = (p) => 880 + 11.2 * Math.hypot(shortest(p.lng - LONDON.lng) * Math.cos(((p.lat + LONDON.lat) / 2) * RAD), p.lat - LONDON.lat);

function painter(canvas) {
  const g = canvas.getContext("2d");
  const plane = new Path2D(PLANE_D);
  let [R, cx, cy, ink] = [0, 0, 0, {}];
  const at = (view, p) => {
    const [l, f, f0] = [(p.lng - view.lng) * RAD, p.lat * RAD, view.lat * RAD];
    const x = Math.cos(f) * Math.sin(l);
    const y = Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l);
    return { x: cx + R * x, y: cy - R * y, z: Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l) };
  };
  const ring = (view, pts) => {
    let any = false;
    const out = pts.map(([lng, lat]) => {
      const q = at(view, { lng, lat });
      if (q.z >= 0) { any = true; return q; }
      const m = Math.hypot(q.x - cx, q.y - cy) || 1;
      return { x: cx + ((q.x - cx) / m) * R, y: cy + ((q.y - cy) / m) * R };
    });
    if (!any) return;
    g.beginPath();
    out.forEach((q) => g.lineTo(q.x, q.y));
    g.closePath();
    g.fill();
    g.stroke();
  };
  const disc = (q, r, fill, line, width) => {
    g.beginPath();
    g.arc(q.x, q.y, r, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (line) { g.strokeStyle = line; g.lineWidth = width; g.stroke(); }
  };
  return {
    radius: () => R,
    base(view) {
      const k = Math.min(2, devicePixelRatio || 1);
      const [w, h] = [canvas.clientWidth, canvas.clientHeight];
      if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) [canvas.width, canvas.height] = [Math.round(w * k), Math.round(h * k)];
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, w, h);
      [R, cx, cy] = [Math.max(0, Math.min(w, h) / 2 - 2), w / 2, h / 2];
      ink = { pen: css(canvas, "--pen"), sheet: css(canvas, "--sheet"), sea: css(canvas, "--pastel-blue"), edge: css(canvas, "--pastel-blue-edge") };
      disc({ x: cx, y: cy }, R, ink.sea);
      g.fillStyle = ink.sheet;
      g.strokeStyle = ink.edge;
      g.lineWidth = 0.8;
      RINGS.forEach((r) => ring(view, r));
      disc({ x: cx, y: cy }, R, null, ink.edge, 1.5);
    },
    route(view, path, shown) {
      g.setLineDash([5, 6]);
      g.lineWidth = 1.8;
      g.strokeStyle = ink.pen;
      g.lineCap = "round";
      g.beginPath();
      let down = false;
      for (const p of path.slice(0, Math.ceil(path.length * shown))) {
        const q = at(view, p);
        if (q.z < 0) down = false;
        else if (down) g.lineTo(q.x, q.y);
        else { g.moveTo(q.x, q.y); down = true; }
      }
      g.stroke();
      g.setLineDash([]);
    },
    spot(view, p) {
      const q = at(view, p);
      if (q.z >= 0.05) disc(q, 2.6, ink.sheet, ink.pen, 1.2);
    },
    pin(view, p, r) {
      const q = at(view, p);
      if (q.z < 0.05) return;
      disc(q, r + 3, ink.sheet);
      disc(q, r, ink.pen, ink.pen, 1.5);
    },
    plane(view, path, shown, landing) {
      const i = Math.max(1, Math.round((path.length - 1) * shown));
      const [a, b] = [at(view, path[i - 1]), at(view, path[i])];
      if (shown <= 0.01 || landing >= 1 || b.z < 0.05) return;
      const k = 0.92 * (1 - 0.6 * landing);
      g.save();
      g.globalAlpha = 1 - landing;
      g.translate(b.x, b.y);
      g.rotate(Math.atan2(b.y - a.y, b.x - a.x));
      g.scale(k, k);
      g.translate(-12, -12);
      g.lineJoin = "round";
      g.lineWidth = 3;
      g.strokeStyle = ink.sheet;
      g.stroke(plane);
      g.fillStyle = ink.pen;
      g.fill(plane);
      g.restore();
    },
  };
}

export function globe(canvas, { onPick }) {
  const paint = painter(canvas);
  let view = facing(PLACES[0]);
  let [lit, coast, rest, takeoff] = [0, 0, 0, 0];
  let [drag, move, clock] = [null, null, 0];
  let held = false;
  const draw = () => {
    const u = still() ? 1 : takeoff ? clamp((clock - takeoff) / flightMs(PLACES[lit])) : 0;
    paint.base(view);
    if (u) paint.route(view, PATHS[lit], easeInOut(u));
    PLACES.forEach((p, i) => i !== lit && paint.spot(view, p));
    paint.pin(view, LONDON, 4);
    paint.pin(view, PLACES[lit], 7);
    if (u) paint.plane(view, PATHS[lit], easeInOut(u), clamp(u * 10 - 9));
  };
  const show = (i, byHand = true) => {
    [lit, rest, coast, takeoff] = [i, byHand ? -4000 : 0, 0, 0];
    const to = facing(PLACES[i]);
    if (still()) view = to;
    else move = { from: { ...view }, by: { lng: shortest(to.lng - view.lng), lat: to.lat - view.lat }, t0: clock };
    onPick(i);
    draw();
  };
  const nearest = () => PLACES.reduce((best, p, i) => {
    const far = (q) => { const f = facing(q); return Math.hypot(shortest(f.lng - view.lng) * Math.cos(view.lat * RAD), f.lat - view.lat); };
    return far(p) < far(PLACES[best]) ? i : best;
  }, 0);
  on(canvas, "pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), ...view }; move = null; coast = 0; takeoff = 0; canvas.setPointerCapture(e.pointerId); });
  on(canvas, "pointermove", (e) => {
    if (!drag) return;
    const k = 70 / paint.radius();
    view = { lng: drag.lng - (e.clientX - drag.x) * k, lat: clamp(drag.lat + (e.clientY - drag.y) * k, -70, 70) };
    const now = performance.now();
    if (now > drag.lt) coast = coast * 0.6 + ((-(e.clientX - drag.lx) * k) / (now - drag.lt)) * 0.4;
    drag.lx = e.clientX;
    drag.lt = now;
    if (still()) draw();
  });
  const drop = () => {
    if (!drag) return;
    coast = performance.now() - drag.lt > 80 || still() ? 0 : clamp(coast, -0.9, 0.9);
    drag = null;
    if (Math.abs(coast) < 0.04) show(nearest());
  };
  on(canvas, "pointerup", drop);
  on(canvas, "pointercancel", drop);
  new ResizeObserver(draw).observe(canvas);
  loop(canvas, (now, dt) => {
    clock = now;
    if (still()) return;
    if (coast) {
      view.lng += coast * dt * 1000;
      coast *= 0.94 ** (dt * 62);
      if (Math.abs(coast) < 0.02) show(nearest());
    } else if (move) {
      const u = clamp((now - move.t0) / 1500);
      const e = easeInOut(u);
      view = { lng: move.from.lng + move.by.lng * e, lat: move.from.lat + move.by.lat * e };
      if (u > 0.75 && !takeoff) takeoff = now;
      if (u === 1) move = null;
    } else if (!drag) {
      rest += dt * 1000;
      if (rest > 6500 && !held) show((lit + 1) % PLACES.length, false);
    }
    draw();
  });
  show(0, false);
  return { show, hold: () => (held = !held) };
}
