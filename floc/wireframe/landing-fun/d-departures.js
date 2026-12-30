import { FAQ, FEATURES, PEOPLE, REGION_TONE, YOU, shortPlace } from "./data.js";
import { TRIPS } from "./maps.js";
import { $, $$, confetti, cta, every, face, faces, footer, ghost, header, ico, later, loop, narrow, on, once, plane, routeMap, still } from "./kit.js";
import { phone, priceCard, proNow, proSoon, screen, stores } from "./screens.js";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const flaps = (n, cls = "") => `<span class="flaps ${cls}" data-flaps="${n}" aria-hidden="true">${"<i> </i>".repeat(n)}</span>`;
function flip(el, text, wait = 0) {
  const want = text.toUpperCase().padEnd(+el.dataset.flaps).slice(0, +el.dataset.flaps);
  [...el.children].forEach((cell, i) => {
    cell.stop?.();
    const last = want[i];
    if (still() || cell.textContent === last) { cell.textContent = last; return; }
    let left = 3 + ((i * 5 + wait) % 5);
    const turn = () => {
      cell.textContent = left > 0 ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : last;
      cell.classList.toggle("a");
      if (left-- > 0) cell.stop = later(62, turn);
    };
    cell.stop = later(wait + i * 34, turn);
  });
}

const row = (t, i) => `<li><button type="button" data-row="${i}"><span class="hide">${t.title}, ${t.nights} nights, from ${t.price}</span>${flaps(15)}${flaps(2, "num")}${flaps(6, "num price-f")}<b class="d-light">Ready</b></button></li>`;
const walker = (p, i, bag = true) => `<li style="--i:${i}" class="d-walk">${bag ? `<span class="d-bag t-${["red", "yellow", "blue", "green"][i % 4]}"></span>` : ""}<span class="d-body who-${p.tone}"><span class="d-head who-${p.tone}">${p.name.slice(0, 2)}</span></span><i class="leg"></i><i class="leg two"></i></li>`;
const hero = `
  <section class="d-hero" id="top"><div class="wrap"><div class="d-hero-head"><h1>Six friends. One&nbsp;trip. All&nbsp;aboard.</h1>
      <div><p class="lede">Keep the destination, dates, route and costs in one place. Plan on your own, or with everyone who’s coming.</p><div class="acts">${cta()}${ghost()}</div></div></div>
    <div class="d-board"><div class="d-cols" aria-hidden="true"><span>To</span><span>Nights</span><span>From</span><span>Trip</span></div><ul>${TRIPS.map(row).join("")}</ul></div></div>
    <div class="d-floor" aria-hidden="true"><ul>${[...PEOPLE, YOU].map((p, i) => walker(p, i)).join("")}</ul></div>
  </section>`;

const PASSES = [
  ["blue", "Check in", "Send one link. Friends vote on ideas and mark their dates with just a name.", "people", `<div class="d-mini">${faces(PEOPLE, 34)}</div>`],
  ["yellow", "Board", "The route, the days and every booking sit on the trip, where all of you can see them.", "pin", `<div class="d-mini d-dots"><i></i><i></i><i></i><i></i></div>`],
  ["green", "Take off", "Log what you paid. Floc works out who owes who, and everyone gets one number.", "money", `<div class="d-mini"><b class="nums">£200.00</b></div>`],
];
const passes = `<section class="d-steps"><div class="wrap"><h2>Three passes and you’re off</h2><ol class="d-passes">${PASSES.map(([tone, name, text, icon, extra], i) => `<li class="t-${tone}" data-in style="--i:${i}"><div class="d-pass-main"><h3>${name}</h3><p>${text}</p>${extra}</div><div class="d-pass-stub">${ico(icon, 34)}<span class="d-bars"></span></div></li>`).join("")}</ol></div></section>`;

const bag = (f, i) => `<button type="button" class="d-case t-${f.tone}" data-bag="${i}" aria-pressed="false"><span class="d-handle"></span><span class="d-shell">${ico(f.icon, 34)}<b>${f.tab}</b></span><span class="d-tag"></span></button>`;
const belt = `
  <section class="d-claim"><div class="wrap d-claim-head"><h2>Everything the trip needs, off the belt</h2><p class="lede">Pick a bag to open it.</p></div>
    <div class="d-belt" data-belt><div class="d-bags" data-bags>${FEATURES.map(bag).join("")}</div><div class="d-track" aria-hidden="true"></div></div>
    <div class="wrap"><div class="d-open" data-open aria-live="polite"></div></div></section>`;

const porthole = (t, i) => `<button type="button" class="d-window" data-window="${i}" data-in style="--i:${i}" aria-pressed="false"><span class="d-frame"><span class="d-view">${routeMap(t.map, { tone: REGION_TONE[t.region], label: `The ${t.title} route` })}<i class="d-puff"></i></span><span class="d-blind"></span></span><b>${shortPlace(t.country)}</b><small class="nums">${t.nights} nights</small></button>`;
const borrow = `
  <section class="d-cabin" id="borrow"><div class="wrap"><div class="d-cabin-head"><h2>Borrow a trip</h2><p class="lede">A finished route to start from. Change anything.</p></div>
    <div class="d-windows">${TRIPS.map(porthole).join("")}</div><div class="d-seat" data-seat aria-live="polite"></div></div></section>`;

const app = `
  <section class="d-app"><div class="wrap d-app-in"><div class="d-scan" data-in><div class="d-tray">${phone("days")}${phone("money")}<span class="d-ray"></span></div><div class="d-rollers" aria-hidden="true">${"<i></i>".repeat(16)}</div></div>
    <div class="d-app-copy"><h2>The plan in your pocket.</h2><p class="lede">Each day’s plan, who owes who and what to bring. On the web now; the apps are coming.</p>${stores()}</div></div></section>`;

const pro = `
  <section class="d-pro"><div class="wrap d-pro-in"><div><h2>Pro, for anyone who wants it.</h2><p class="lede">Everyone on the trip uses Floc free. Pro adds tools that only you see.</p><h3>In Pro now</h3>${proNow()}<h3>Coming soon to Pro</h3>${proSoon()}</div>
    <div class="d-hang"><div class="d-swing"><span class="d-string"></span><div class="d-luggage"><span class="d-hole"></span>${priceCard()}</div></div></div></div></section>`;

const faq = `
  <section class="d-info"><div class="wrap d-info-in"><div class="d-info-head"><span class="d-big-i" aria-hidden="true">i</span><h2>Before you ask</h2></div>
    <ul>${FAQ.map((f, i) => `<li><button type="button" data-q aria-expanded="${i === 0}" aria-controls="d-a${i}"><span class="d-sign">${ico(f.icon, 26)}</span><b>${f.q}</b><span class="d-arrow">${ico("arrow", 26)}</span></button><p id="d-a${i}" ${i ? "hidden" : ""}>${f.a}</p></li>`).join("")}</ul></div></section>`;

const close = `
  <section class="d-gate" id="start" data-in><div class="wrap"><h2>Where to, then?</h2>
    <form class="d-final" data-final><div class="d-final-main"><label for="d-dest">Trip</label><input id="d-dest" maxlength="14" autocomplete="off"><div class="d-final-board">${flaps(14)}</div>
      <dl><div><dt>When</dt><dd>Ask the group</dd></div><div><dt>Who</dt><dd>${face(YOU, 26)}</dd></div><div><dt>Route</dt><dd>Draw it together</dd></div></dl></div>
      <div class="d-final-stub"><button class="b b-main" type="submit">Start this trip</button><span>Free for the whole group</span><span class="d-bars"></span></div></form></div>
    <div class="d-runway" aria-hidden="true"><span class="d-jet" data-jet>${plane()}</span></div></section>`;

function board(root) {
  const rows = $$("[data-row]", root);
  let order = TRIPS.map((_, i) => i);
  const fill = () => rows.forEach((r, k) => {
    const t = TRIPS[order[k]];
    r.dataset.row = order[k];
    $(".hide", r).textContent = `${t.title}, ${t.nights} nights, from ${t.price}`;
    const [place, nights, price] = $$("[data-flaps]", r);
    flip(place, shortPlace(t.country), k * 130);
    flip(nights, String(t.nights).padStart(2), k * 130 + 260);
    flip(price, t.price.replace(".00", ""), k * 130 + 320);
  });
  fill();
  if (!still()) every(8000, () => { order = [...order.slice(1), order[0]]; fill(); });
  rows.forEach((r) => on(r, "click", () => { $(`[data-window="${r.dataset.row}"]`, root).click(); $("#borrow", root).scrollIntoView({ behavior: still() ? "auto" : "smooth" }); }));
}

function claim(root) {
  const beltBox = $("[data-belt]", root);
  const bags = $$("[data-bag]", root);
  const open = $("[data-open]", root);
  let now = 0;
  let hush = false;
  let touched = false;
  const show = (i, first) => {
    now = i;
    const f = FEATURES[i];
    bags.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    open.className = `d-open t-${f.tone}`;
    open.innerHTML = `<div class="d-lid"><h3>${f.title}</h3><p>${f.line}</p>${f.pro ? `<p class="d-pro-note">${f.pro}</p>` : ""}<div class="d-steps-nav"><button type="button" class="b" data-turn="-1" aria-label="Previous bag">${ico("back")}</button><button type="button" class="b" data-turn="1" aria-label="Next bag">${ico("arrow")}</button></div></div><div class="d-hinge"></div><div class="d-inside">${screen(f.key)}</div>`;
    if (first) once([open], () => open.classList.add("in"), 0.3); else { void open.offsetWidth; open.classList.add("in", "snap"); }
  };
  bags.forEach((b) => on(b, "click", () => { touched = true; show(+b.dataset.bag); }));
  on(open, "click", (e) => { const t = e.target.closest("[data-turn]"); if (!t) return; touched = true; const way = +t.dataset.turn; show((now + way + 7) % 7); $(`[data-turn="${way}"]`, open).focus({ preventScroll: true }); });
  on(beltBox, "pointerenter", () => { hush = true; });
  on(beltBox, "pointerleave", () => { hush = false; });
  on(beltBox, "focusin", () => { hush = true; });
  on(beltBox, "focusout", () => { hush = false; });
  show(0, true);
  if (still() || narrow()) { beltBox.classList.add("rail"); return; }
  const gap = 226;
  const total = () => Math.max(gap * 7, beltBox.clientWidth + gap);
  let run = 0;
  const lay = () => { const all = total(); const step = all / 7; bags.forEach((b, i) => { const x = (i * step + run) % all - 210; b.style.transform = `translateX(${x}px)`; }); };
  lay();
  loop(beltBox, (_, dt) => { if (!hush) { run += dt * 62; lay(); $(".d-track", root).style.backgroundPositionX = `${run}px`; } });
  every(6500, () => { const r = open.getBoundingClientRect(); if (!touched && !hush && r.top < innerHeight * 0.8 && r.bottom > 0) show((now + 1) % 7); });
}

function cabin(root) {
  const windows = $$("[data-window]", root);
  const pick = (i) => {
    const t = TRIPS[i];
    windows.forEach((w, k) => w.setAttribute("aria-pressed", String(k === i)));
    $("[data-seat]", root).innerHTML = `<div class="d-ticket"><div><b>${t.title}</b><p>${t.map.stops.map((s) => s.name).join(" · ")}</p></div><dl><div><dt>Nights</dt><dd class="nums">${t.nights}</dd></div><div><dt>From</dt><dd class="nums">${t.price}</dd></div><div><dt>Best</dt><dd>${t.best}</dd></div></dl>${cta("Start this trip")}</div>`;
  };
  windows.forEach((w, i) => on(w, "click", () => pick(i)));
  pick(0);
}

export const departures = {
  html: () => `${header()}<main>${hero}${passes}${belt}${borrow}${app}${pro}${faq}${close}</main>${footer()}`,
  wire(root) {
    board(root);
    claim(root);
    cabin(root);
    $$("[data-q]", root).forEach((q) => on(q, "click", () => { const a = q.nextElementSibling; a.hidden = !a.hidden; q.setAttribute("aria-expanded", String(!a.hidden)); }));
    const input = $("#d-dest", root);
    const sign = $(".d-final [data-flaps]", root);
    flip(sign, "anywhere");
    on(input, "input", () => flip(sign, input.value || "anywhere"));
    on($("[data-final]", root), "submit", (e) => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      const jet = $("[data-jet]", root);
      jet.classList.remove("go");
      void jet.offsetWidth;
      jet.classList.add("go");
      const box = $(".d-gate", root);
      confetti(box, box.clientWidth / 2, 300, 70);
    });
  },
};
