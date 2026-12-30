import { FEATURES, YOU, shortPlace } from "./data.js";
import { TRIPS } from "./maps.js";
import { globe } from "./globe.js";
import { $, $$, clamp, confetti, cta, every, face, footer, ghost, header, loop, mix, narrow, on, onScroll, still } from "./kit.js";
import { phone, priceCard, proNow, proSoon, screen, stores } from "./screens.js";
import { play } from "./gl.js";
import { banner, lettering, picture, plane, write } from "./props.js";
import { flips, wireFlips } from "./parts.js";
import { boat, cloud, parasol, pine, stars, swell, town, train, tree } from "./scenery.js";

const layer = (depth, inner, cls = "") => `<svg class="b-layer ${cls}" data-depth="${depth}" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
const rays = Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M-7-104 0-134 7-104Z"/>`).join("");
const coast = `
  ${layer(6, `<g transform="translate(1090 150)"><g class="sun-rays">${rays}</g><circle class="sun" r="84"/></g>`)}
  ${layer(10, cloud(120, 60, 1.3, 0) + cloud(560, 20, 0.9, 1) + cloud(940, 110, 1.1, 2) + cloud(1290, 40, 1, 3))}
  ${layer(14, `<path class="far" d="M0 440 250 340 480 400 760 180 806 192 842 178 1130 392 1290 340 1440 380V560H0Z"/><path class="snow" d="M695 231 760 180l46 12 36-14 72 54-40-6-30 16-36-16-40 18-30-16Z"/><g class="puffs"><circle cx="800" cy="160" r="16"/><circle cx="820" cy="134" r="22"/><circle cx="850" cy="102" r="30"/></g>`)}
  ${layer(22, `<path class="mid" d="M0 420C160 330 330 350 480 420S800 500 960 430 1300 330 1440 380V560H0Z"/>${pine(90, 398, 0.8)}${pine(210, 380, 0.65)}${pine(1330, 372, 0.8)}${tree(1236, 392, 0.7)}${tree(1258, 390, 0.55)}`)}
  ${layer(32, `<path class="near" d="M0 500C200 470 330 440 520 470L1080 478C1230 440 1320 430 1440 420V560H0Z"/>${town(560, 480)}${tree(530, 486, 0.95)}${tree(506, 486, 0.7)}${tree(1096, 486, 1)}${tree(1122, 482, 0.75)}${tree(1150, 480, 0.9)}`)}
  ${layer(40, `<g class="sea one"><path d="${swell(500, 9, 160, 560)}"/></g>${boat(300, 512, 0.95)}<g class="sea two"><path d="${swell(526, 8, 120, 560)}"/></g>`)}`;

const hero = `
  <section class="b-hero" id="top">${coast}
    <div class="b-tow" data-tow><canvas aria-hidden="true"></canvas></div>
    <div class="b-hero-copy"><h1>Trip planning, sorted.</h1>
      <p class="lede">Keep the destination, dates, route and costs in one place. Plan on your own, or with everyone who’s coming.</p>
      <div class="acts">${cta()}${ghost()}</div></div>
  </section>`;

const strip = (inner) => `<svg class="b-strip" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
const STRIPS = {
  where: strip(`${cloud(80, 10, 0.9, 1)}${cloud(1180, 40, 1.1, 2)}<path class="ground" d="M0 170C300 110 520 190 820 160S1240 120 1440 160V201H0Z"/>`),
  when: strip(`<path class="ground" d="M0 176C260 130 460 180 760 172S1200 130 1440 168V201H0Z"/>${parasol(150, 172, "red")}${parasol(1190, 158, "blue", 0.9)}`),
  plan: strip(`<path class="hill" d="M0 160C240 60 420 80 640 150S1100 70 1440 130V201H0Z"/>${pine(220, 108, 0.9)}${tree(330, 104, 0.8)}${tree(1180, 116, 0.9)}${tree(1210, 118, 0.7)}<path class="ground" d="M0 184H1440V201H0Z"/><path class="line" d="M0 184H1440"/><g transform="translate(0 184)">${train}</g>`),
  money: strip(`${town(40, 190)}${town(930, 190)}<path class="ground" d="M0 188H1440V201H0Z"/>`),
  packing: strip(`${boat(260, 168, 1.1)}${boat(1140, 172, 0.7)}<path class="ground" d="${swell(174, 8, 120, 201, 1440)}"/>`),
  notes: strip(`<path class="line" d="M0 30Q240 110 480 40T960 40 1440 30"/>${Array.from({ length: 15 }, (_, i) => `<circle class="bulb" style="--i:${i % 5}" cx="${i * 100 + 30}" cy="${66 + Math.sin(i * 1.3) * 16}" r="9"/>`).join("")}<path class="ground" d="M0 176C360 130 700 190 1000 170S1300 140 1440 160V201H0Z"/>`),
  tickets: strip(`${pine(180, 172, 1.1)}${tree(260, 172, 1)}${pine(1220, 160, 1.2)}<path class="ground" d="M0 170C360 130 560 176 860 160S1220 120 1440 150V201H0Z"/>`),
};
const journey = `
  <div class="b-journey" data-journey><svg class="b-trail" data-trail aria-hidden="true"><path class="ahead"/><path class="behind"/></svg><span class="b-flyer" data-flyer aria-hidden="true"><canvas></canvas></span>
    ${FEATURES.map((f, i) => `<section class="b-stop s-${f.tone}" data-stop data-in>
      <div class="wrap b-stop-in"><div class="b-copy"><h2>${f.title}</h2><p class="lede">${f.line}</p>${f.pro ? `<p class="chip t-grey">${f.pro}</p>` : ""}</div>
        <span class="b-pin" data-pin><b class="nums">${i + 1}</b></span><div class="b-card">${screen(f.key)}</div></div>${STRIPS[f.key]}</section>`).join("")}
  </div>`;

const borrow = `
  <section class="b-night" id="borrow"><svg class="b-stars" viewBox="0 0 1440 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${stars(90)}</svg>
    <div class="wrap b-night-head"><h2>Borrow a trip</h2><p class="lede">A finished route to start from. Change anything.</p>
      <div class="b-picks" role="group" aria-label="Trips">${TRIPS.map((t, i) => `<button type="button" data-pick="${i}" aria-pressed="false">${shortPlace(t.country)}</button>`).join("")}</div></div>
    <div class="b-globe"><canvas data-globe role="img" aria-label="A globe with six trips on it. Drag to turn it."></canvas>
      <div class="b-boarding" data-boarding></div></div>
  </section>`;

const balloon = `<svg class="b-balloon" viewBox="0 0 320 380" aria-hidden="true"><path class="w-blue" d="M160 6C70 6 8 74 8 152c0 76 66 128 110 178h84c44-50 110-102 110-178C312 74 250 6 160 6Z"/><path class="w-sheet" d="M160 6c-54 0-86 66-86 146 0 76 34 128 56 178h60c22-50 56-102 56-178 0-80-32-146-86-146Z"/><path class="w-pen" d="M160 6c-22 0-34 66-34 146 0 76 12 128 20 178h28c8-50 20-102 20-178 0-80-12-146-34-146Z"/><path class="line" d="M118 332 60 380M202 332l58 48M146 332l-20 48M174 332l20 48"/></svg>`;
const pro = `
  <section class="b-pro"><div class="wrap b-pro-in"><div><h2>Pro, for anyone who wants it.</h2><p class="lede">Everyone on the trip uses Floc free. Pro adds tools that only you see.</p><h3>In Pro now</h3>${proNow()}<h3>Coming soon to Pro</h3>${proSoon()}</div>
    <div class="b-lift">${balloon}${priceCard()}</div></div></section>`;

const app = `
  <section class="b-app"><svg class="b-app-sky" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="sun" cx="1010" cy="560" r="250"/>${cloud(120, 80, 1.2, 0)}${cloud(700, 40, 0.9, 1)}</svg>
    <div class="wrap b-app-in"><div class="b-app-copy"><h2>The plan in your pocket.</h2><p class="lede">Each day’s plan, who owes who and what to bring. On the web now; the apps are coming.</p>${stores()}</div>
      <div class="b-floats" data-in><div class="b-float">${phone("days")}</div><div class="b-float late">${phone("money")}</div></div></div>
    <svg class="b-surf" viewBox="0 0 1440 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="sea one"><path d="${swell(30, 12, 180, 121)}"/></g><g class="sea two"><path d="${swell(62, 10, 144, 121)}"/></g></svg></section>`;

const close = `
  <section class="b-close" id="start" data-in>${layer(0, cloud(140, 40, 1.2, 0) + cloud(1040, 20, 1, 2) + `<path class="mid" d="M0 440C260 350 500 380 760 440S1200 380 1440 420V560H0Z"/>${pine(120, 412, 0.9)}${pine(1290, 418, 0.9)}<path class="near" d="M0 500H1440V560H0Z"/><path class="strip-line" d="M20 532H1440"/>`)}
    <span class="b-lander" data-lander><canvas aria-hidden="true"></canvas></span>
    <div class="wrap"><h2>Where to, then?</h2><form class="b-arrive" data-arrive><div><label for="b-dest">Trip</label><input id="b-dest" maxlength="24" autocomplete="off"><dl><div><dt>When</dt><dd>Ask the group</dd></div><div><dt>Who</dt><dd>${face(YOU, 26)}</dd></div><div><dt>Route</dt><dd>Draw it together</dd></div></dl></div>
      <div class="b-stub"><button class="b b-main" type="submit">Start this trip</button><span>Free for the whole group</span></div></form></div></section>`;

function sky(root) {
  const box = $(".b-hero", root);
  const layers = $$("[data-depth]", box);
  let px = 0;
  const place = () => layers.forEach((l) => { l.style.transform = `translate(${-px * l.dataset.depth}px, ${Math.min(scrollY, 900) * (0.3 - l.dataset.depth * 0.0075)}px) scale(1.06)`; });
  if (still()) return;
  on(box, "pointermove", (e) => { if (e.pointerType === "mouse") { px = e.clientX / innerWidth - 0.5; place(); } });
  onScroll(place);
  const words = ["Sicily?", "Lisbon?", "Iceland?", "Japan?", "Sorted."];
  let at = 0;
  const pic = picture(1024, 210, (g) => write(g, words[at], 512, 152, lettering(140), "ink", "center"));
  const pull = banner(pic);
  play($("[data-tow] canvas", root), { root: pull, cam: { eye: [0.9, 0.9, 9.4], at: [0.9, 0, 0], fov: 0.42 }, light: { reach: 5, at: [0, 0, 0], from: [-0.4, 0.9, 0.8] } }, (t) => {
    pull.rot = [Math.sin(t * 0.9) * 0.1, 0, Math.sin(t * 0.7) * 0.03];
    pull.pos = [0, Math.sin(t * 1.1) * 0.12, 0];
  });
  every(2600, () => { at = (at + 1) % words.length; pic.refresh(); });
}

function route(root) {
  const box = $("[data-journey]", root);
  const svg = $("[data-trail]", root);
  const [ahead, behind] = $$("path", svg);
  const flyer = $("[data-flyer]", root);
  const stops = $$("[data-stop]", root);
  const pins = $$("[data-pin]", box);
  const CRUISE = 760;
  let length = 1;
  let table = [];
  let shown = 0;
  const build = () => {
    const frame = box.getBoundingClientRect();
    const small = narrow();
    const marks = pins.map((p) => { const r = p.getBoundingClientRect(); return { x: r.left - frame.left + r.width / 2, y: r.top - frame.top + r.height / 2 }; });
    svg.setAttribute("viewBox", `0 0 ${frame.width} ${frame.height}`);
    svg.style.height = `${frame.height}px`;
    const mid = frame.width / 2;
    let d = `M${mid} -40L${marks[0].x} ${marks[0].y}`;
    marks.forEach((p, i) => {
      const next = marks[i + 1];
      const edge = stops[i].offsetTop + stops[i].offsetHeight;
      if (!next) { d += `L${p.x} ${edge}`; return; }
      if (small) { d += `L${next.x} ${next.y}`; return; }
      const side = i % 2 ? -1 : 1;
      const far = Math.min(470, frame.width * 0.34) * side;
      d += `L${p.x} ${edge - 175}C${p.x} ${edge - 60} ${p.x + far} ${edge - 190} ${p.x + far} ${edge - 80}`;
      d += `C${p.x + far} ${edge + 40} ${next.x} ${edge - 60} ${next.x} ${edge + 90}L${next.x} ${next.y}`;
    });
    ahead.setAttribute("d", d);
    behind.setAttribute("d", d);
    length = ahead.getTotalLength();
    behind.style.strokeDasharray = length;
    table = Array.from({ length: 401 }, (_, i) => { const p = ahead.getPointAtLength((i / 400) * length); return { x: p.x, y: p.y, at: (i / 400) * length }; });
    let deep = -1e9;
    table.forEach((p) => { deep = Math.max(deep, p.y); p.deep = deep; });
  };
  const goal = () => {
    const y = innerHeight * 0.5 - box.getBoundingClientRect().top;
    const i = table.findIndex((p) => p.deep >= y);
    if (i < 0) return length;
    if (!i) return 0;
    const [a, b] = [table[i - 1], table[i]];
    return mix(a.at, b.at, clamp((y - a.deep) / Math.max(1, b.deep - a.deep)));
  };
  const jet = plane();
  const pose = { heading: Math.PI / 2, roll: 0 };
  const place = () => {
    const p = ahead.getPointAtLength(shown);
    flyer.style.transform = `translate(${p.x}px,${p.y}px)`;
    behind.style.strokeDashoffset = length - shown;
    pins.forEach((pin, i) => pin.classList.toggle("been", stops[i].offsetTop + pin.offsetTop < p.y + 60));
    return p;
  };
  build();
  const look = new ResizeObserver(() => { build(); shown = Math.min(shown, length); place(); });
  look.observe(box);
  if (still()) { shown = length; behind.style.strokeDashoffset = 0; flyer.hidden = true; pins.forEach((p) => p.classList.add("been")); return; }
  let pace = 0;
  const fly = (dt) => {
    const to = goal();
    const top = box.getBoundingClientRect().top;
    const hidden = (at) => { const y = ahead.getPointAtLength(at).y + top; return y < -90 || y > innerHeight + 90; };
    if (hidden(shown) && Math.abs(to - shown) > innerHeight) {
      const way = Math.sign(to - shown);
      let near = to;
      while (!hidden(near) && (near - shown) * way > 0) near -= way * 24;
      if ((near - shown) * way > 0) { shown = near; pace = way * 380; }
    }
    const want = clamp((to - shown) * 1.7, -CRUISE, CRUISE);
    pace += clamp(want - pace, -900 * dt, 900 * dt);
    shown = clamp(shown + pace * dt, 0, length);
    place();
    const [a, b] = [ahead.getPointAtLength(Math.max(0, shown - 26)), ahead.getPointAtLength(Math.min(length, shown + 26))];
    const back = pace < -40 ? -1 : 1;
    const aim = Math.atan2((b.y - a.y) * back, (b.x - a.x) * back);
    const off = Math.atan2(Math.sin(aim - pose.heading), Math.cos(aim - pose.heading));
    const turn = clamp(off * 4.2, -2.6, 2.6);
    pose.heading += turn * dt;
    pose.roll = mix(pose.roll, turn * 0.34, clamp(dt * 5));
  };
  place();
  loop(box, (_, dt) => fly(dt));
  play($("canvas", flyer), { root: jet, cam: { eye: [0, 7.4, 3.4], at: [0, 0, 0], fov: 0.4 }, light: { reach: 2.4, at: [0, 0, 0], from: [-0.5, 1, 0.35] } }, (t) => {
    jet.rot = [pose.roll + Math.sin(t * 1.3) * 0.05, -pose.heading, 0];
    jet.size = 1 + Math.sin(t * 1.7) * 0.025;
  });
}

function lander(root) {
  const jet = plane();
  const spot = $("[data-lander]", root);
  play($("canvas", spot), { root: jet, cam: { eye: [0, 1.1, 7], at: [0, 0, 0], fov: 0.42 }, light: { reach: 2.4, at: [0, 0, 0], from: [-0.4, 1, 0.8] } }, (t) => { jet.rot = [Math.sin(t) * 0.03, -0.28, 0]; });
}

function night(root) {
  const buttons = $$("[data-pick]", root);
  const g = globe($("[data-globe]", root), { onPick(i) {
    const t = TRIPS[i];
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    $("[data-boarding]", root).innerHTML = `<div class="b-pass"><div><b>${t.title}</b><p>${t.map.stops.map((s) => s.name).join(" · ")}</p></div><dl><div><dt>Nights</dt><dd class="nums">${t.nights}</dd></div><div><dt>From</dt><dd class="nums">${t.price}</dd></div></dl>${cta("Start this trip")}</div>`;
  } });
  buttons.forEach((b) => on(b, "click", () => g.show(+b.dataset.pick)));
}

export const flight = {
  html: () => `${header()}<main>${hero}${journey}${borrow}${pro}${app}${flips}${close}</main>${footer()}`,
  wire(root) {
    sky(root);
    route(root);
    night(root);
    lander(root);
    wireFlips(root);
    on($("[data-arrive]", root), "submit", (e) => {
      e.preventDefault();
      if (!$("#b-dest", root).value.trim()) return $("#b-dest", root).focus();
      const box = $(".b-close", root);
      confetti(box, box.clientWidth / 2, 320, 70);
    });
  },
};
