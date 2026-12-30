import { FEATURES, PEOPLE, YOU, who } from "./data.js";
import { SICILY } from "./maps.js";
import { $, $$, clamp, confetti, cta, ease, face, faces, footer, ghost, header, ico, later, loop, mix, narrow, on, onScroll, routeMap, still } from "./kit.js";
import { screen } from "./screens.js";
import { borrow, flips, hand, pocket, pro, wireFlips } from "./parts.js";

const CHAT = [
  ["Kit", "i sent a link last week somewhere"], ["Maya", "september? not the second week"], ["Sam", "wait who’s actually coming"],
  ["Priya", "flat was 960, send me your bit"], ["Jo", "where was that restaurant list"], ["Alex", "what are we doing tuesday"],
  ["Sam", "who’s bringing the speaker"], ["Kit", "sicily or lisbon??"], ["Alex", "can someone forward the boarding pass"],
  ["Jo", "sorry only just seen this"], ["Maya", "did anyone book the car"], ["Priya", "ok final answer by friday pls"],
];
const LANDS = { 1: "dates", 2: "going", 3: "each", 5: "route", 7: "name" };

const bubble = ([name, text], i) => `<li class="bub" data-b="${i}">${face(who(name), 28)}<span>${text}</span></li>`;
const ticket = `
  <div class="a-ticket" data-ticket>
    <div class="a-ticket-map">${routeMap(SICILY, { tone: "green", label: "The route round Sicily", crop: "40 30 320 230" })}</div>
    <div class="a-ticket-body">
      <p class="a-ticket-name" data-slot="name">Sicily</p>
      <dl><div data-slot="dates"><dt>Dates</dt><dd class="nums">12 – 19 Sep</dd></div><div data-slot="going"><dt>Going</dt><dd>${faces(PEOPLE, 22)}</dd></div>
        <div data-slot="route"><dt>Route</dt><dd>4 stops, 7 nights</dd></div><div data-slot="each"><dt>Each</dt><dd class="nums">£200.00</dd></div></dl>
    </div><span class="a-stamp">Sorted</span>
  </div>`;

const hero = `
  <section class="a-hero" id="top">
    <div class="a-hero-copy"><h1>Get the trip out of the group&nbsp;chat.</h1>
      <p class="lede">Keep the destination, dates, route and costs in one place. Plan on your own, or with everyone who’s coming.</p>
      <div class="acts">${cta()}${ghost()}</div></div>
    <div class="a-pit" data-pit><ul>${CHAT.map(bubble).join("")}</ul>${ticket}
      <button class="b a-sort" type="button" data-sort>Sort it out</button></div>
  </section>`;

const row = (list, cls) => `<div class="a-run ${cls}"><div>${[...list, ...list].map((m, i) => `<span${i >= list.length ? ' aria-hidden="true"' : ""}>${m[1]}</span>`).join("")}</div></div>`;
const noise = `<section class="a-noise" aria-label="What the group chat sounds like">${row(CHAT.slice(0, 6), "")}${row(CHAT.slice(6), "back")}</section>`;

const answers = `
  <section class="a-answers">
    <div class="wrap a-answers-head"><h2>They said it in the chat. It’s on the trip.</h2></div>
    <div class="wrap a-split">
      <aside class="a-thread" aria-hidden="true"><div class="a-thread-top">${faces(PEOPLE, 28)}<b>Holiday??</b></div>
        <ul>${FEATURES.map((f) => `<li data-said="${f.key}">${face(who(f.by), 28)}<span>${f.before}</span><i>${ico("check", 15)}</i></li>`).join("")}</ul></aside>
      <ol class="a-panels">${FEATURES.map((f) => `
        <li class="a-panel t-${f.tone}" data-panel="${f.key}" data-in>
          <p class="a-said">${face(who(f.by), 28)}<span>${f.before}</span></p>
          <div class="a-panel-copy"><h3>${f.title}</h3><p>${f.line}</p>${f.pro ? `<p class="a-pro">${f.pro}</p>` : ""}</div>${screen(f.key)}</li>`).join("")}</ol>
    </div>
  </section>`;

const close = `
  <section class="a-close" id="start"><div class="wrap"><h2>Where to, then?</h2>
    <ul class="a-close-chat" data-close-chat aria-live="polite"><li>${face(who("Priya"), 32)}<span>so are we actually doing this?</span></li><li class="mine" data-mine hidden><span></span>${face(YOU, 32)}</li></ul>
    <form class="a-compose" data-compose><input id="a-dest" maxlength="24" aria-label="Where to" autocomplete="off"><button class="b b-main" type="submit">Start this trip</button></form>
    <p class="a-free">Free for the whole group</p></div></section>`;

function physics(root) {
  const pit = $("[data-pit]", root);
  const hero = $(".a-hero", root);
  const board = $("[data-ticket]", root);
  const btn = $("[data-sort]", root);
  const els = $$(".bub", root);
  const count = narrow() ? 8 : els.length;
  let sorted = false;
  let auto = () => {};
  let at = 0;
  let touched = false;
  let box = { w: pit.clientWidth, h: pit.clientHeight };
  els.forEach((el, i) => { el.hidden = i >= count; });
  const bits = els.slice(0, count).map((el, i) => ({ el, i, w: el.offsetWidth, h: el.offsetHeight, x: 0, y: 0, vx: 0, vy: 0, r: 0 }));
  const FLOOR = 78;
  const top = () => -pit.offsetTop;
  const drop = () => bits.forEach((b, i) => {
    b.x = 12 + ((i * 0.381 + 0.08) % 1) * Math.max(0, box.w - b.w - 24);
    b.y = top() - 90 - i * 120;
    b.vx = (i % 2 ? 1 : -1) * 40;
    b.vy = 0;
  });
  const draw = (b, scale = 1, fade = 1) => {
    b.el.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.r}deg) scale(${scale})`;
    b.el.style.opacity = fade;
  };
  let held = null;
  let shove = { x: 0, y: 0 };
  const settle = () => {
    for (let pass = 0; pass < 7; pass++) {
      for (let i = 0; i < bits.length; i++) for (let j = i + 1; j < bits.length; j++) {
        const [a, b] = [bits[i], bits[j]];
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox <= 0 || oy <= 0) continue;
        const [ka, kb] = a === held ? [0, 1] : b === held ? [1, 0] : [0.5, 0.5];
        if (oy < ox) {
          const s = a.y + a.h / 2 < b.y + b.h / 2 ? 1 : -1;
          a.y -= s * oy * ka;
          b.y += s * oy * kb;
          const v = (a.vy + b.vy) / 2;
          a.vy = v - s * Math.abs(a.vy - b.vy) * 0.1;
          b.vy = v + s * Math.abs(a.vy - b.vy) * 0.1;
          a.vx *= 0.985;
          b.vx *= 0.985;
        } else {
          const s = a.x + a.w / 2 < b.x + b.w / 2 ? 1 : -1;
          a.x -= s * ox * ka;
          b.x += s * ox * kb;
          [a.vx, b.vx] = [b.vx * 0.6, a.vx * 0.6];
        }
      }
      for (const b of bits) {
        if (b.y + b.h > box.h - FLOOR) { b.y = box.h - FLOOR - b.h; b.vy = b.vy > 60 ? -b.vy * 0.28 : 0; b.vx *= 0.94; }
        if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx) * 0.5; }
        if (b.x + b.w > box.w - 8) { b.x = box.w - 8 - b.w; b.vx = -Math.abs(b.vx) * 0.5; }
      }
    }
  };
  const fly = (clock) => {
    const t = clock - at;
    const p = pit.getBoundingClientRect();
    bits.forEach((b, i) => {
      const slot = LANDS[b.i];
      const k = ease(clamp((t - i * 70) / 760));
      if (slot) {
        const s = $(`[data-slot="${slot}"]`, board).getBoundingClientRect();
        const to = { x: s.left - p.left + s.width / 2 - b.w / 2, y: s.top - p.top + s.height / 2 - b.h / 2 };
        b.x = mix(b.from.x, to.x, k);
        b.y = mix(b.from.y, to.y, k) - Math.sin(k * Math.PI) * 90;
        draw(b, mix(1, 0.35, k), 1 - clamp((k - 0.8) / 0.2));
      } else {
        b.x = mix(b.from.x, b.from.x + (b.from.x + b.w / 2 < box.w / 2 ? -1 : 1) * box.w * 0.8, k);
        draw(b, 1, 1 - k);
      }
      b.r = mix(b.r, 0, 0.1);
    });
  };
  let clockNow = 0;
  const sort = () => {
    sorted = true;
    held = null;
    at = clockNow;
    bits.forEach((b) => { b.from = { x: b.x, y: b.y }; });
    pit.classList.add("sorted");
    board.classList.add("in");
    btn.textContent = "Mess it up again";
    if (!still()) later(1250, () => sorted && confetti(hero, hero.clientWidth / 2, pit.offsetTop + 90));
  };
  const mess = () => {
    sorted = false;
    pit.classList.remove("sorted");
    board.classList.remove("in");
    btn.textContent = "Sort it out";
    drop();
  };
  on(btn, "click", () => { auto(); touched = true; if (sorted) mess(); else sort(); });
  if (still()) { pit.classList.add("sorted", "still"); board.classList.add("in"); btn.hidden = true; return; }
  drop();
  on(pit, "pointerdown", (e) => {
    const el = e.target.closest(".bub");
    if (!el || sorted) return;
    auto();
    touched = true;
    held = bits.find((b) => b.el === el);
    const p = pit.getBoundingClientRect();
    shove = { x: e.clientX - p.left - held.x, y: e.clientY - p.top - held.y };
    el.setPointerCapture(e.pointerId);
    held.tx = held.x;
    held.ty = held.y;
  });
  on(pit, "pointermove", (e) => {
    if (!held) return;
    const p = pit.getBoundingClientRect();
    held.tx = e.clientX - p.left - shove.x;
    held.ty = e.clientY - p.top - shove.y;
  });
  on(window, "pointerup", () => { held = null; });
  on(window, "pointercancel", () => { held = null; });
  on(window, "resize", () => { box = { w: pit.clientWidth, h: pit.clientHeight }; bits.forEach((b) => { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; }); });
  document.fonts.ready.then(() => bits.forEach((b) => { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; }));
  loop(pit, (clock, dt) => {
    clockNow = clock;
    if (sorted) return fly(clock);
    for (const b of bits) {
      if (b === held) {
        b.vx = (b.tx - b.x) / Math.max(dt, 0.008) * 0.35;
        b.vy = (b.ty - b.y) / Math.max(dt, 0.008) * 0.35;
      } else b.vy += 1900 * dt;
      b.vx = clamp(b.vx, -1600, 1600);
      b.vy = clamp(b.vy, -1600, 1600);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.995;
      b.r = mix(b.r, clamp(b.vx * 0.02, -9, 9), 0.12);
    }
    settle();
    bits.forEach((b) => draw(b));
  });
  auto = later(5600, () => { if (!touched) sort(); });
}

function thread(root) {
  const panels = $$("[data-panel]", root);
  const said = $$("[data-said]", root);
  onScroll(() => {
    const line = innerHeight * 0.55;
    let now = -1;
    panels.forEach((p, i) => { if (p.getBoundingClientRect().top < line) now = i; });
    said.forEach((s, i) => { s.classList.toggle("done", i < now); s.classList.toggle("now", i === now); });
  });
}

function compose(root) {
  const input = $("#a-dest", root);
  const mine = $("[data-mine]", root);
  const say = () => {
    const text = input.value.trim();
    mine.hidden = !text;
    $("span", mine).textContent = text ? `yes. ${text}. i’ve made the trip` : "";
  };
  on(input, "input", say);
  on($("[data-compose]", root), "submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) return input.focus();
    const box = $(".a-close", root);
    confetti(box, box.clientWidth / 2, box.clientHeight * 0.6, 70);
  });
}

export const chat = {
  html: () => `${header()}<main>${hero}${noise}${answers}${borrow()}${pocket()}${pro}${flips}${close}</main>${footer()}`,
  wire(root) {
    physics(root);
    thread(root);
    hand(root);
    wireFlips(root);
    compose(root);
  },
};
