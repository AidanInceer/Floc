import { TRIPS } from "./maps.js";
import { WORLD } from "./world.js";
import { clamp, loop, mix, on, still } from "./kit.js";

const RAD = Math.PI / 180;
const wrap = (d) => (((d % 360) + 540) % 360) - 180;
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function globe(canvas, { onPick }) {
  const g = canvas.getContext("2d");
  let W, H, R, cx, cy;
  let lit = 0;
  let drag = null;
  let spin = 0;
  let from = null;
  let since = 0;
  const mid = TRIPS.map((t) => {
    const n = t.map.stops.length;
    return { lat: t.map.stops.reduce((a, s) => a + s.lat, 0) / n, lng: t.map.stops.reduce((a, s) => a + s.lng, 0) / n };
  });
  const aim = (i) => ({ lng: mid[i].lng, lat: mid[i].lat - 27 });
  let view = { ...aim(0) };
  const size = () => {
    const k = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * k;
    canvas.height = H * k;
    g.setTransform(k, 0, 0, k, 0, 0);
    R = clamp(W * 0.46, 300, 600);
    cx = W / 2;
    cy = R + 24;
  };
  const put = (lng, lat) => {
    const l = (lng - view.lng) * RAD;
    const f = lat * RAD;
    const f0 = view.lat * RAD;
    const x = Math.cos(f) * Math.sin(l);
    const y = Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l);
    const z = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l);
    return [cx + x * R, cy - y * R, z];
  };
  const draw = (trail) => {
    const tone = { sea: css("--pen"), land: css("--pastel-green"), edge: css("--pastel-green-ink"), ink: css("--ink"), sheet: css("--sheet"), glow: css("--pastel-blue-edge"), pin: css("--pastel-yellow-edge") };
    g.clearRect(0, 0, W, H);
    g.fillStyle = tone.glow;
    g.globalAlpha = 0.18;
    g.beginPath(); g.arc(cx, cy, R + 20, 0, 7); g.fill();
    g.globalAlpha = 1;
    g.fillStyle = tone.sea;
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.save();
    g.clip();
    g.strokeStyle = tone.glow;
    g.globalAlpha = 0.25;
    g.lineWidth = 1;
    for (let lat = -60; lat <= 80; lat += 20) line(Array.from({ length: 73 }, (_, i) => put(i * 5 - 180, lat)));
    for (let lng = -180; lng < 180; lng += 20) line(Array.from({ length: 33 }, (_, i) => put(lng, i * 5 - 80)));
    g.globalAlpha = 1;
    g.fillStyle = tone.land;
    g.strokeStyle = tone.edge;
    g.lineWidth = 0.6;
    for (const ring of WORLD) {
      let any = false;
      const pts = [];
      for (let i = 0; i < ring.length; i += 2) {
        let [x, y, z] = put(ring[i], ring[i + 1]);
        if (z > 0) any = true;
        else { const m = Math.hypot(x - cx, y - cy) || 1; x = cx + ((x - cx) / m) * R * 1.01; y = cy + ((y - cy) / m) * R * 1.01; }
        pts.push(x, y);
      }
      if (!any) continue;
      g.beginPath();
      for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.closePath(); g.fill(); g.stroke();
    }
    TRIPS.forEach((t, i) => { if (i !== lit) dot(put(mid[i].lng, mid[i].lat), 6, tone.pin, tone.ink); });
    const stops = TRIPS[lit].map.stops.map((s) => put(s.lng, s.lat));
    const upto = trail * (stops.length - 1);
    g.strokeStyle = tone.ink;
    g.lineWidth = 3;
    g.setLineDash([7, 5]);
    g.beginPath();
    stops.forEach(([x, y], i) => {
      if (i > Math.ceil(upto)) return;
      if (!i) return g.moveTo(x, y);
      const k = clamp(upto - i + 1);
      const p = stops[i - 1];
      g.lineTo(mix(p[0], x, k), mix(p[1], y, k));
    });
    g.stroke();
    g.setLineDash([]);
    stops.forEach((p, i) => { if (i <= upto + 0.01) dot(p, 6.5, tone.ink, tone.sheet); });
    g.restore();
  };
  const line = (pts) => {
    g.beginPath();
    let up = false;
    for (const [x, y, z] of pts) { if (z < 0) { up = false; continue; } if (up) g.lineTo(x, y); else g.moveTo(x, y); up = true; }
    g.stroke();
  };
  const dot = ([x, y, z], r, fill, ring) => {
    if (z < 0) return;
    g.beginPath(); g.arc(x, y, r, 0, 7);
    g.fillStyle = fill; g.fill();
    g.strokeStyle = ring; g.lineWidth = 2; g.stroke();
  };
  size();
  on(window, "resize", () => { size(); draw(1); });
  on(canvas, "pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, view: { ...view } }; from = null; canvas.setPointerCapture(e.pointerId); });
  on(canvas, "pointermove", (e) => {
    if (!drag) return;
    const was = view.lng;
    view = { lng: drag.view.lng - ((e.clientX - drag.x) / R) * 57, lat: clamp(drag.view.lat + ((e.clientY - drag.y) / R) * 57, -75, 60) };
    spin = wrap(view.lng - was);
    if (still()) draw(1);
  });
  const drop = () => { if (drag) { drag = null; since = 0; } };
  on(canvas, "pointerup", drop);
  on(canvas, "pointercancel", drop);
  const show = (i) => {
    lit = i;
    since = 0;
    spin = 0;
    from = { ...view };
    if (still()) { view = aim(i); from = null; draw(1); }
    onPick(i);
  };
  draw(1);
  if (!still()) loop(canvas, (_, dt) => {
    if (!drag) since += dt;
    if (from) {
      const t = clamp(since / 1.5);
      const k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      const to = aim(lit);
      view = { lng: from.lng + wrap(to.lng - from.lng) * k, lat: mix(from.lat, to.lat, k) };
      if (t === 1) from = null;
    } else if (!drag) {
      view.lng += spin;
      spin *= 0.94;
      if (since > 7) show((lit + 1) % TRIPS.length);
    }
    draw(clamp((since - 1.2) / 2));
  });
  onPick(0);
  return { show };
}
