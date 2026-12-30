import { FEATURES, YOU } from "./data.js";
import { $, $$, clamp, confetti, cta, face, footer, ghost, header, mix, narrow, on, onScroll, still } from "./kit.js";
import { screen } from "./screens.js";
import { globe } from "./globe.js";
import { borrow, flips, hand, pocket, pro, tilt, wireFlips } from "./parts.js";
import { group, node, onScreen, place, play } from "./gl.js";
import { ball, mould, puck, sheet } from "./shapes.js";
import { STOPS, ballot, banner, boat, calendar, island, lettering, money, notebook, passes, picture, plane, suitcase, write } from "./props.js";

const SPOTS = {
  where: { at: [-13, 0, 8], eye: [1.4, 4.6, 9.6], aim: 1.1, make: ballot },
  when: { at: [-17, 0, -7], eye: [-2.2, 7.4, 7.6], aim: 0.5, make: calendar },
  plan: { at: [0, 0, 0], eye: [0.6, 6.9, 8.2], aim: 0.2 },
  money: { at: [14, 0, 7], eye: [1.2, 5.4, 7.4], aim: 0.3, make: money },
  packing: { at: [17, 0, -7], eye: [-1.6, 5, 7.6], aim: 1, make: suitcase },
  notes: { at: [30, 0, 3], eye: [0.8, 5.6, 5.6], aim: 0.7, make: notebook },
  tickets: { at: [27, 0, 18], eye: [-1.4, 3, 8], aim: 1.4, make: passes },
};
const KEYS = FEATURES.map((f) => f.key);

const hero = `<div class="e-hero"><h1>Trip planning, sorted.</h1>
  <p class="lede">Keep the destination, dates, route and costs in one place. Plan on your own, or with everyone who’s coming.</p>
  <div class="acts">${cta()}${ghost()}</div></div>`;
const stop = (f, i) => `
  <section class="e-stop${i % 2 ? " right" : ""}" data-stop="${f.key}" data-in><div class="wrap"><div class="e-card"><h2>${f.title}</h2><p>${f.line}</p>${f.pro ? `<p class="e-pro">${f.pro}</p>` : ""}${screen(f.key)}</div></div></section>`;
const world = `
  <div class="e-world" id="top" data-3d>${hero}
    <div class="e-stage"><canvas data-world role="img" aria-label="A model of Sicily in the sea, with a plane flying round it"></canvas>
      <ul class="e-names" aria-hidden="true">${STOPS.map((s) => `<li><b>${s.name}</b> <span class="nums">${s.nights} night${s.nights > 1 ? "s" : ""}</span></li>`).join("")}</ul></div>
    <div class="e-path"><div class="e-first" data-stop="top"></div>${FEATURES.map(stop).join("")}</div>
  </div>`;
const close = `
  <section class="e-close" id="start" data-3d><canvas data-tow role="img" aria-label="A plane pulling a banner with your trip’s name"></canvas>
    <div class="wrap"><h2>Where to, then?</h2><form data-go><label for="e-dest">Trip</label><input id="e-dest" maxlength="20" autocomplete="off" placeholder="Sicily"><button class="b b-main" type="submit">Start this trip</button></form>
      <p class="e-with">${face(YOU, 28)}<span>You, and anyone you invite. Free for the whole group.</span></p></div></section>`;

const cloud = (s) => {
  const m = mould();
  [[-0.9, 0, 0.5], [-0.3, 0.22, 0.72], [0.5, 0.1, 0.62], [1.1, -0.06, 0.42]].forEach(([x, y, r]) => m.add(ball(r, 18), "white", place([x, y, 0], [0, 0, 0], [1, 0.72, 0.9])));
  return node(m.done(), { size: s });
};
const ocean = (r) => node(mould().add(sheet(r, 26, 90), "sea").done(), { kind: 1 });
const raft = (w, d) => node(mould().add(puck(1, 0.3, 0.05, 60), "shallow", place([0, -0.25, 0], [0, 0, 0], [w * 1.2, 1, d * 1.22])).add(puck(1, 0.26, 0.09, 60), "sand", place([0, -0.12, 0], [0, 0, 0], [w, 1, d])).done());
const far = (v, to, dt, pace) => v.map((x, i) => x + (to[i] - x) * (1 - Math.exp(-dt * pace)));

function pilot() {
  const body = plane();
  const trail = Array.from({ length: 16 }, () => node(mould().add(ball(0.075, 8), "white").done()));
  const was = [];
  let [p, a, tilted, speed] = [[5, 3.2, 3], 2, 0, 2];
  return {
    kids: [body, ...trail],
    step(dt, t, focus, reach, high) {
      const out = Math.atan2(p[2] - focus[2], p[0] - focus[0]);
      const carrot = [focus[0] + Math.cos(out - 0.7) * reach, focus[2] + Math.sin(out - 0.7) * reach];
      const gap = Math.hypot(p[0] - focus[0], p[2] - focus[2]);
      const want = Math.atan2(carrot[1] - p[2], carrot[0] - p[0]);
      const off = Math.atan2(Math.sin(want - a), Math.cos(want - a));
      const turn = clamp(off * 1.6, -1.05, 1.05);
      a += turn * dt;
      speed = mix(speed, 2.1 + clamp((gap - reach) * 0.42, 0, 4.4), clamp(dt * 1.2));
      p = [p[0] + Math.cos(a) * speed * dt, mix(p[1], high + Math.sin(t * 0.8) * 0.18, clamp(dt * 1.1)), p[2] + Math.sin(a) * speed * dt];
      tilted = mix(tilted, turn * 0.62, clamp(dt * 3));
      body.pos = p;
      body.rot = [tilted, -a, Math.sin(t * 0.8) * 0.04];
      if (!was.length || Math.hypot(p[0] - was[0][0], p[2] - was[0][2]) > 0.34) { was.unshift([...p]); was.length = Math.min(was.length, trail.length + 3); }
      trail.forEach((n, i) => { const q = was[i + 3]; n.off = !q; if (q) { n.pos = q; n.size = 1.05 - i / 17; } });
    },
  };
}

function archipelago(root) {
  const canvas = $("[data-world]", root);
  const names = $$(".e-names li", root);
  const sicily = island();
  const jet = pilot();
  const sets = {};
  const isles = KEYS.filter((k) => k !== "plan").map((k) => {
    const s = SPOTS[k];
    const o = s.make();
    sets[k] = o;
    const wide = { where: [3.7, 2.3], when: [3.1, 2.7], money: [3.7, 2.9], packing: [2.5, 2.1], notes: [2.6, 2.2], tickets: [2.7, 1.8] }[k];
    if (k === "notes") { o.root.rot = [-1.02, 0, 0]; o.root.pos = [0, 0.95, 0]; }
    if (k === "tickets") { o.root.pos = [0, 1.45, 0]; o.root.rot = [-0.14, 0.12, 0]; }
    if (k === "packing" || k === "money") o.root.pos = [0, 0.17, 0];
    if (k === "when") o.root.pos = [0, 0.08, 0];
    return group([raft(...wide), o.root], { pos: s.at });
  });
  const boats = [boat(), boat(), boat()];
  const clouds = [[-11, 1.7, -4.5, 0.9], [11, 1.8, -5, 1], [-21, 4, -16, 1.4], [22, 4, -15, 1.3], [34, 3, -7, 1.4]].map(([x, y, z, s]) => { const c = cloud(s); c.home = [x, y, z]; return c; });
  const scene = { root: group([ocean(70), sicily.root, ...isles, ...boats, ...clouds, ...jet.kids]), cam: { eye: [0, 10, 18], at: [0, 0, 0], fov: 0.62, shift: [0, 0] }, light: { reach: 9, at: [0, 0, 0], from: [-0.6, 1, 0.55] }, fade: 46, centre: [0, 0, 0] };
  let [now, began, clock, drift] = ["top", 0, 0, [0, 0]];
  const speed = { eye: [0, 0, 0], at: [0, 0, 0] };
  const pack = (t) => sets.packing.pose(1, (i) => clamp((t - 0.7 - i * 0.42) / 0.95), t, (i, s) => [Math.cos((i / 6) * 6.28 + s * 0.24) * 2.1, 2.5 + Math.sin(i * 2.4 + s) * 0.24, 0.3 + Math.sin((i / 6) * 6.28 + s * 0.24) * 0.9]);
  const goal = () => {
    const small = narrow();
    if (now === "top") return small ? { eye: [0, 9.4, 14.6], at: [0, 0.3, 0], shift: [0, -0.06] } : { eye: [1.6, 7.3, 12.8], at: [0, 0.4, 0], shift: [0, -0.3] };
    const s = SPOTS[now];
    const side = KEYS.indexOf(now) % 2 ? -1 : 1;
    const back = (small ? 1.12 : 1.18) * (now === "where" ? 1.36 : now === "money" ? 1.2 : 1);
    return { eye: s.at.map((v, i) => v + s.eye[i] * back), at: [s.at[0], s.aim, s.at[2]], shift: small ? [0, 0.02] : [0.36 * side, 0] };
  };
  const chase = (key, to, dt) => {
    const w = 2.3;
    scene.cam[key] = scene.cam[key].map((x, i) => { speed[key][i] += ((to[i] - x) * w * w - 2 * w * speed[key][i]) * dt; return x + speed[key][i] * dt; });
  };
  const view = play(canvas, scene, (t, dt) => {
    clock = t;
    const to = goal();
    if (still() || t < 0.05) Object.assign(scene.cam, to);
    else {
      chase("eye", [to.eye[0] + drift[0] * 1.2, to.eye[1] + drift[1] * 0.7, to.eye[2]], dt);
      chase("at", to.at, dt);
      scene.cam.shift = far(scene.cam.shift, to.shift, dt, 2);
    }
    const hub = now === "top" ? [0, 0, 0] : SPOTS[now].at;
    scene.light.at = far(scene.light.at, hub, still() ? 9 : dt, 2.6);
    scene.centre = [scene.cam.at[0], 0, scene.cam.at[2]];
    const since = (k) => (k === now && !still() ? t - began - 0.7 : 60 + t);
    sicily.step(t, now === "plan" && !still() ? clamp((t - began - 0.9) / 6.5) : now === "top" && !still() ? clamp((t - 0.6) / 5) : 1);
    KEYS.forEach((k) => { if (k === "packing") pack(since(k)); else if (sets[k]) sets[k].step(since(k)); });
    boats.forEach((b, i) => { const a = t * (0.05 + i * 0.012) + i * 2.2; const [rx, rz] = [6 + i * 1.6, 4.6 + i * 1.1]; b.pos = [Math.cos(a) * rx, 0.02 + Math.sin(t * 1.3 + i) * 0.04, Math.sin(a) * rz]; b.rot = [Math.sin(t * 1.1 + i) * 0.07, -Math.atan2(Math.cos(a) * rz, -Math.sin(a) * rx), Math.cos(t * 0.9 + i) * 0.05]; });
    clouds.forEach((c, i) => { c.pos = [c.home[0] + Math.sin(t * 0.09 + i) * 1.6, c.home[1], c.home[2]]; });
    const [hx, , hz] = hub;
    if (still()) { jet.kids[0].pos = [hx - 3.2, 3.4, hz - 1]; jet.kids[0].rot = [0.2, -0.3, 0]; jet.kids.slice(1).forEach((n) => { n.off = true; }); } else jet.step(dt, t, [hx, 0, hz - (now === "top" ? 0 : 2.6)], now === "top" ? 5 : 3.7, now === "top" ? 2.2 : 3.1);
    queueMicrotask(label);
  });
  function label() {
    const small = narrow();
    const on = now === "plan" || (now === "top" && !small);
    const newest = sicily.pins.reduce((n, pin, i) => (pin.size > 0.6 ? i : n), -1);
    names.forEach((el, i) => {
      const p = scene.view && onScreen(scene, canvas, [STOPS[i].at[0], STOPS[i].at[1] + 0.68, STOPS[i].at[2]]);
      const up = on && p && sicily.pins[i].size > 0.6 && (!small || i === newest);
      el.classList.toggle("up", Boolean(up));
      if (p) el.style.translate = `${p[0]}px ${p[1]}px`;
    });
  }
  const stops = $$("[data-stop]", root);
  onScroll(() => {
    const line = innerHeight * (narrow() ? 0.72 : 0.5);
    let next = "top";
    stops.forEach((s) => { if (s.getBoundingClientRect().top < line) next = s.dataset.stop; });
    if (next === now) return;
    now = next;
    began = clock;
    if (still()) view.draw();
  });
  on(window, "pointermove", (e) => { if (e.pointerType === "mouse") drift = [e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight]; });
}

function tow(root) {
  const canvas = $("[data-tow]", root);
  const input = $("#e-dest", root);
  const pic = picture(1024, 210, (g) => { const words = `${input.value.trim() || "Sicily"}?`; let size = 150; g.font = lettering(size); while (g.measureText(words).width > 940) { size -= 6; g.font = lettering(size); } write(g, words, 512, 105 + size * 0.34, lettering(size), "ink", "center"); });
  const pull = banner(pic);
  const sicily = island();
  const ship = boat();
  const puffs = [cloud(1.2), cloud(1.6)];
  sicily.root.pos = [2, 0, -7];
  const scene = { root: group([ocean(60), sicily.root, pull, ship, ...puffs]), cam: { eye: [0, 3, 13], at: [0, 2.7, 0], fov: 0.62, shift: [0, 0] }, light: { reach: 11, at: [0, 0, -3], from: [-0.5, 1, 0.8] }, fade: 44, centre: [0, 0, -4] };
  const view = play(canvas, scene, (t) => {
    const small = narrow();
    scene.cam.eye = small ? [0, 3.2, 17] : [0, 3, 13];
    scene.cam.shift = small ? [0, -0.52] : [0, -0.34];
    sicily.step(t, 1);
    pull.pos = [(small ? -1.1 : -0.9) + Math.sin(t * 0.35) * 0.7, (small ? 4.1 : 3.5) + Math.sin(t * 0.9) * 0.14, 2];
    pull.rot = [Math.sin(t * 0.7) * 0.05, 0, Math.cos(t * 0.9) * 0.02];
    pull.size = small ? 0.68 : 0.95;
    ship.pos = [-4.4 + Math.sin(t * 0.12) * 2, 0.02, -1];
    ship.rot = [Math.sin(t * 1.1) * 0.07, 0.1, 0];
    puffs.forEach((c, i) => { c.pos = [i ? 8 : -8.5, i ? 6.4 : 5.2, -9]; });
  });
  on(input, "input", () => { pic.refresh(); if (still()) view.draw(); });
  on($("[data-go]", root), "submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) return input.focus();
    const box = $(".e-close", root);
    confetti(box, box.clientWidth / 2, box.clientHeight * 0.4, 80);
  });
}

export const islands = {
  html: () => `${header()}<main>${world}${borrow('<div class="p-globe"><canvas data-globe role="img" aria-label="A globe with six trips on it. Drag to turn it."></canvas></div>')}${pocket(true)}${pro}${flips}${close}</main>${footer()}`,
  wire(root) {
    archipelago(root);
    let turn = null;
    let from = false;
    const pick = hand(root, (i) => { if (!from) turn?.show(i); });
    turn = globe($("[data-globe]", root), { onPick(i) { from = true; pick(i); from = false; } });
    tilt(root);
    wireFlips(root);
    tow(root);
  },
};
