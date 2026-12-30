import { FEATURES, YOU } from "./data.js";
import { $, $$, clamp, confetti, cta, ease, face, footer, ghost, header, ico, mix, narrow, on, still } from "./kit.js";
import { screen } from "./screens.js";
import { globe } from "./globe.js";
import { borrow, flips, hand, pocket, pro, tilt, wireFlips } from "./parts.js";
import { group, node, place, play } from "./gl.js";
import { mould, puck, sheet } from "./shapes.js";
import { CREW, arcs, beat, calendar, island, lettering, money, notebook, passes, pawn, picture, plane, suitcase, thing, write } from "./props.js";

const AGAIN = { where: "Spin the globe", when: "Find the week again", plan: "Drive it again", money: "Split it again", packing: "Share it out again", notes: "Write it again", tickets: "Deal them again" };
const hero = `
  <section class="f-hero" id="top" data-3d><canvas data-case role="img" aria-label="A blue suitcase packing itself for a trip"></canvas>
    <div class="wrap"><div class="f-hero-copy"><h1>The whole trip, in one case.</h1><p class="lede">Keep the destination, dates, route and costs in one place. Plan on your own, or with everyone who’s coming.</p><div class="acts">${cta()}${ghost()}</div></div></div></section>`;
const band = (f, i) => `
  <section class="f-band t-${f.tone}${i % 2 ? " flip" : ""}" data-band="${f.key}" data-3d><div class="wrap"><h2>${f.title}</h2>
    <div class="f-row"><div class="f-thing${f.key === "where" ? " f-globe" : ""}"><canvas ${f.key === "where" ? "data-where" : "data-thing"} role="img" aria-label="${f.title}, as a model you can turn"></canvas></div>
      <div class="f-side"><p class="f-line">${f.line}</p>${f.pro ? `<p class="f-pro">${f.pro}</p>` : ""}<button class="b f-again" type="button" data-again>${ico("replay")}${AGAIN[f.key]}</button><div data-in>${screen(f.key)}</div></div></div></div></section>`;
const close = `
  <section class="f-close" id="start" data-3d><canvas data-tag role="img" aria-label="A suitcase with your trip’s name on the tag"></canvas>
    <div class="wrap"><div class="f-close-copy"><h2>Where&nbsp;to, then?</h2><form data-go><label for="f-dest">Write it on the tag</label><input id="f-dest" maxlength="18" autocomplete="off" placeholder="Sicily"><button class="b b-main" type="submit">Start this trip</button></form>
      <p class="f-with">${face(YOU, 28)}<span>You, and anyone you invite. Free for the whole group.</span></p></div></div></section>`;

const FLOOR = mould().add(sheet(14, 4, 48), "ink").done();
const floor = (y) => node(FLOOR, { kind: 3, pos: [0, y, 0] });
const front = [-0.5, 0.9, 0.75];

function packing(root) {
  const canvas = $("[data-case]", root);
  const kit = suitcase();
  const jet = plane();
  const spin = group([kit.root]);
  const scene = { root: group([spin, jet, floor(-0.02)]), cam: { eye: [0, 4.6, 10.4], at: [0, 1.25, 0], fov: 0.6, shift: [0, 0] }, light: { reach: 6.5, at: [0, 0.8, 0], from: front }, fade: 11, centre: [0, 0, 0] };
  let [turn, aim] = [0, 0];
  on(window, "pointermove", (e) => { if (e.pointerType === "mouse") aim = (e.clientX / innerWidth - 0.5) * 0.5; });
  play(canvas, scene, (t, dt) => {
    const small = narrow();
    scene.cam.shift = small ? [0, -0.42] : [0.42, -0.06];
    scene.cam.eye = small ? [0, 6.4, 17.4] : [0, 4.8, 11.4];
    const u = still() ? 5.4 : (t + 1.6) % 11;
    const shut = ease(beat(u, 6.4, 0.7)) * (1 - ease(beat(u, 8.5, 0.8)));
    const away = (i) => 1 - clamp((u - 9 - i * 0.07) / 1.1);
    const thud = Math.sin(clamp((u - 7) / 0.35) * Math.PI) * 0.07;
    kit.pose(1 - shut, (i) => (still() ? (i < 3 ? 1 : 0) : u > 8.6 ? away(i) : clamp((u - 2.8 - i * 0.5) / 0.9)), t, (i, s) => { const a = (i / 6) * Math.PI * 2 + s * 0.22; return [Math.cos(a) * 1.95, 2.85 + Math.sin(a * 2 + 1) * 0.55, 0.2 + Math.sin(a) * 1.1]; });
    turn = mix(turn, aim, clamp(dt * 3));
    spin.rot = [0, -0.34 + turn + Math.sin(t * 0.4) * 0.05, 0];
    spin.pos = [0, -thud, 0];
    spin.size = 1.12;
    const a = -t * 0.55;
    jet.pos = [Math.cos(a) * 3.2, 3.7 + Math.sin(a * 2) * 0.25, Math.sin(a) * 1.9 - 0.4];
    jet.rot = [-0.38, -Math.atan2(-Math.cos(a) * 1.9, Math.sin(a) * 3.2), 0.05];
    jet.size = 0.72;
  });
}

function shelf() {
  const names = ["speaker", "cream", "aid", "camera", "hat"];
  const tones = ["who4", "who2", "who6", "who1", "who7"];
  const stands = names.map((_, i) => node(mould().add(puck(0.56, 0.3 + (i % 2) * 0.26, 0.06, 40), "white").add(puck(0.5, 0.03, 0.012, 40), tones[i], place([0, 0.29 + (i % 2) * 0.26, 0])).done(), { pos: [(i - 2) * 1.28, 0, i % 2 ? -0.75 : 0.15] }));
  const things = names.map(thing);
  const people = tones.map(pawn);
  return {
    root: group([...stands, ...things, ...people]),
    step(t) {
      things.forEach((n, i) => {
        const [x, , z] = stands[i].pos;
        const base = 0.36 + (i % 2) * 0.26 + [0.38, 0.32, 0.28, 0.26, 0.05][i] * 1.25;
        const k = beat(t, 0.2 + i * 0.28, 0.65);
        n.pos = [x, base + 0.14 + (1 - ease(k)) * 3.4 + Math.sin(t * 1.5 + i) * 0.05, z - 0.02];
        n.rot = [i === 4 ? 0.25 : 0, (1 - ease(k)) * 5 + Math.sin(t * 0.5 + i) * 0.35, 0];
        n.size = 1.25 * clamp(k * 6);
        const j = beat(t, 1.7 + i * 0.34, 0.6);
        people[i].pos = arcs([(i - 2) * 1.28, 0, 3.4], [x + 0.02, 0, z + 0.86], ease(j), 0.9);
        people[i].size = 1.35 * clamp(j * 5);
      });
    },
  };
}

const LOOKS = {
  when: { make: calendar, eye: [-0.8, 9, 6.6], aim: 0.1, floor: -0.35, yaw: 0.18 },
  plan: { make: () => { const o = island(); const tray = node(mould().add(puck(4.5, 0.3, 0.1, 72), "white", place([0.1, -0.6, 0], [0, 0, 0], [1, 1, 0.72])).add(puck(4.36, 0.06, 0.025, 72), "sea", place([0.1, -0.34, 0], [0, 0, 0], [1, 1, 0.71])).done()); return { root: group([tray, o.root]), step: (t) => o.step(t, still() ? 1 : clamp((t - 0.4) / 6.5)) }; }, eye: [0, 6.4, 9.6], aim: 0, floor: -0.6, yaw: -0.2 },
  money: { make: money, eye: [0, 4.9, 7.6], aim: 0.35, floor: -0.23, yaw: 0 },
  packing: { make: shelf, eye: [0, 3.6, 8.6], aim: 0.95, floor: 0, yaw: 0.12 },
  notes: { make: () => { const o = notebook(); o.root.rot = [-0.62, 0, 0]; o.root.pos = [0, 1.02, 0]; return { root: group([o.root]), step: o.step }; }, eye: [0, 3.2, 6.6], aim: 0.95, floor: 0, yaw: 0.16 },
  tickets: { make: passes, eye: [0.4, 0.7, 6.2], aim: 0, floor: -1.55, yaw: -0.12 },
};
function things(root) {
  $$("[data-thing]", root).forEach((canvas) => {
    const box = canvas.closest("[data-band]");
    const look = LOOKS[box.dataset.band];
    const item = look.make();
    const turner = group([item.root]);
    const scene = { root: group([turner, floor(look.floor)]), cam: { eye: look.eye, at: [0, look.aim, 0], fov: 0.62 }, light: { reach: 5.6, at: [0, 0.3, 0], from: front }, fade: 9, centre: [0, 0, 0] };
    let [yaw, pull, held, began, clock, drawn] = [0, 0, null, null, 0, null];
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (began === null) began = clock; } }, { threshold: 0.45 });
    eye.observe(canvas);
    drawn = play(canvas, scene, (t, dt) => {
      clock = t;
      if (!held) pull = mix(pull, 0, clamp(dt * 1.4));
      yaw = mix(yaw, pull, clamp(dt * 9));
      turner.rot = [0, look.yaw + yaw + (still() ? 0 : Math.sin(t * 0.45) * 0.09), 0];
      item.step(still() ? 60 : began === null ? 0 : t - began);
      const wide = canvas.clientWidth / canvas.clientHeight;
      const back = Math.max(1, 1.18 / wide);
      scene.cam.eye = look.eye.map((v) => v * back);
    });
    on(canvas, "pointerdown", (e) => { held = { x: e.clientX, from: pull }; canvas.setPointerCapture(e.pointerId); });
    on(canvas, "pointermove", (e) => { if (held) { pull = held.from + (e.clientX - held.x) / 130; if (still()) { yaw = pull; drawn.draw(); } } });
    ["pointerup", "pointercancel"].forEach((n) => on(canvas, n, () => { held = null; }));
    const again = $("[data-again]", box);
    again.hidden = still();
    on(again, "click", () => { began = clock; });
  });
}

function tag(root) {
  const input = $("#f-dest", root);
  const canvas = $("[data-tag]", root);
  const label = picture(760, 356, (g) => {
    const words = input.value.trim() || "Sicily";
    let size = 170;
    g.font = lettering(size);
    while (g.measureText(words).width > 640) { size -= 6; g.font = lettering(size); }
    write(g, words, 60, 178 + size * 0.36, lettering(size), "ink");
  });
  const kit = suitcase(label);
  kit.tag.size = 1.55;
  kit.tag.pos = [0.62, 0.2, 1.16];
  const crowd = CREW.map(pawn);
  const scene = { root: group([kit.root, ...crowd, floor(-0.02)]), cam: { eye: [0, 3.1, 8.6], at: [0, 0.9, 0], fov: 0.6 }, light: { reach: 6, at: [0, 0.6, 0], from: front }, fade: 10, centre: [0, 0, 0] };
  let [hop, clock] = [-9, 0];
  const view = play(canvas, scene, (t) => {
    clock = t;
    const small = narrow();
    scene.cam.shift = small ? [0, -0.44] : [0.42, -0.04];
    scene.cam.eye = small ? [0, 5.2, 14.6] : [0, 3.1, 8.6];
    kit.pose(0, () => 1, t, () => [0, 0, 0]);
    kit.root.rot = [0, -0.3 + Math.sin(t * 0.5) * 0.06, 0];
    kit.root.pos = [0, Math.sin(clamp((t - hop) / 0.5) * Math.PI) * 0.5, 0];
    kit.tag.rot = [-0.1, 0, -0.07 + Math.sin(t * 1.6) * 0.05];
    crowd.forEach((p, i) => { p.pos = [[-1.75, -1.2, -0.55, 2.0, 2.35, 1.75][i], Math.max(0, Math.sin(t * 4 - i * 0.8)) * (t - hop < 3 ? 0.4 : 0.07), [1.25, 1.75, 2.05, 0.1, 0.9, -0.8][i]]; p.size = 1.7; });
  });
  on(input, "input", () => { label.refresh(); if (still()) view.draw(); });
  on($("[data-go]", root), "submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) return input.focus();
    hop = clock;
    const box = $(".f-close", root);
    confetti(box, box.clientWidth * (narrow() ? 0.5 : 0.7), box.clientHeight * 0.45, 80);
  });
}

export const suitcases = {
  html: () => `${header()}<main>${hero}${FEATURES.map(band).join("")}${borrow()}${pocket(true)}${pro}${flips}${close}</main>${footer()}`,
  wire(root) {
    packing(root);
    let lit = 0;
    const world = globe($("[data-where]", root), { onPick(i) { lit = i; } });
    on($('[data-band="where"] [data-again]', root), "click", () => world.show((lit + 1) % 6));
    things(root);
    hand(root);
    tilt(root);
    wireFlips(root);
    tag(root);
  },
};
