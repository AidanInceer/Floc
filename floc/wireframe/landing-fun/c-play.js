import { FAQ, FEATURES, PEOPLE, REGION_TONE, YOU, shortPlace } from "./data.js";
import { SICILY, TRIPS } from "./maps.js";
import { $, $$, confetti, cta, face, faces, footer, ghost, header, ico, later, on, onScroll, routeMap, routePath, still } from "./kit.js";
import { HEAT, monthHead, phone, pounds, priceCard, proNow, proSoon, screen, stores } from "./screens.js";
import { boat, swell, town } from "./scenery.js";
import { TOYS } from "./c-toys.js";

const byId = (id) => {
  const { map } = TRIPS.find((t) => t.id === id);
  return { ...map, stops: map.stops.reduce((kept, s) => kept.some((k) => Math.hypot(k.x - s.x, k.y - s.y) < 30) ? kept : [...kept, s], []) };
};
const PLACES = {
  Sicily: { map: SICILY, crop: "20 10 360 270", art: `<path class="far" d="M0 210 150 60 300 190V300H0Z"/><path class="snow" d="m121 89 29-29 32 28-20-2-14 10-12-12Z"/><g transform="translate(18 122) scale(.52)">${town(0, 250)}</g><path class="sea-flat" d="${swell(244, 6, 80, 300, 400)}"/><g transform="translate(118 268) scale(.42)">${boat(0, 0)}</g>` },
  Japan: { map: byId("japan-golden-route"), crop: "42 42 310 232", art: `<circle class="sun red" cx="196" cy="92" r="36"/><path class="far" d="M-20 240 140 70h28L330 240V300H-20Z"/><path class="snow" d="m103 109 37-39h28l37 39-22-4-14 12-18-14-20 14-12-12Z"/><path class="gate" d="M98 186q52 13 104 0M108 204h84M118 190v66M182 190v66"/><path class="sea-flat" d="${swell(252, 5, 80, 300, 400)}"/>` },
  Iceland: { map: byId("iceland-ring-road"), crop: "20 10 360 270", art: `<path class="aurora" d="M-10 60Q60 10 130 60T310 40V84Q220 60 130 104T-10 104Z"/><path class="far" d="M-10 230 116 120 160 168 200 132 320 230V300H-10Z"/><path class="snow" d="m91 142 25-22 25 27-15-4-12 9ZM182 148l18-16 22 18-12 0-10 7Z"/><path class="fall" d="M136 178h34v84h-34z"/><path class="streaks" d="M143 180v80M153 180v80M163 180v80"/><path class="near" d="M-10 214 136 196v70h34v-70l150 24V300H-10Z"/>` },
};
const TABS = ["Where", "When", "Route", "Split"];
const hero = `
  <section class="c-hero" id="top"><div class="wrap c-hero-in">
    <div class="c-hero-copy"><h1>Go on, plan one now.</h1><p class="lede">Keep the destination, dates, route and costs in one place. Plan on your own, or with everyone who’s coming.</p>
      <div class="acts">${cta()}${ghost()}</div></div>
    <div class="c-game" data-game><div class="c-tabs" role="group" aria-label="Plan a trip">${TABS.map((t, i) => `<button type="button" data-tab="${i}">${t}</button>`).join("")}</div><div class="c-stage" data-stage></div></div>
  </div></section>`;

const SPAN = { where: "", when: "", plan: "wide", money: "", packing: "", notes: "", tickets: "wide" };
const bento = `<section class="c-toys"><div class="wrap"><h2>Every fiddly bit, have a play</h2><div class="c-bento">${FEATURES.map((f) => `
  <article class="c-toy t-${f.tone} ${SPAN[f.key]} rise" data-toy="${f.key}" data-in><div class="c-toy-copy"><h3>${f.title}</h3><p>${f.line}</p>${f.pro ? `<p class="c-pro-note">${f.pro}</p>` : ""}</div><div class="c-toy-box">${TOYS[f.key].html}</div></article>`).join("")}</div></div></section>`;

const reel = (key, label) => `<div class="c-reel"><span>${label}</span><div class="c-window"><div class="c-strip" data-reel="${key}"></div></div></div>`;
const borrow = `
  <section class="c-slots" id="borrow"><div class="wrap c-slots-in"><div class="c-slots-copy"><h2>Can’t decide? Spin for it</h2><p class="lede">A finished route to start from. Change anything.</p></div>
    <div class="c-machine"><div class="c-reels">${reel("place", "Where")}${reel("nights", "Nights")}${reel("price", "From")}</div><button class="c-lever" type="button" data-spin aria-label="Spin for a trip"><i></i></button><button class="b c-spin" type="button" data-spin>Spin for me</button></div>
    <div class="c-won" data-won aria-live="polite"></div></div></section>`;

const app = `
  <section class="c-app"><div class="wrap c-app-in"><div class="c-app-phone">${phone("days")}<svg class="c-tap" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/></svg></div>
    <div class="c-app-copy"><h2>The plan in your pocket.</h2><p class="lede">Each day’s plan, who owes who and what to bring. On the web now; the apps are coming.</p>${stores()}</div></div></section>`;

const pro = `
  <section class="c-pro" data-pro><div class="wrap"><div class="c-pro-head"><h2>Pro, for anyone who wants it.</h2><button type="button" class="c-switch" role="switch" aria-checked="false" data-switch><i></i><span>Switch Pro on</span></button></div>
    <p class="lede">Everyone on the trip uses Floc free. Pro adds tools that only you see.</p>
    <div class="c-pro-grid"><div class="c-demo"><div class="c-demo-head"><b>Sicily</b><span class="nums">12 – 19 Sep</span>${faces(PEOPLE, 24)}</div>
      <div class="c-demo-row"><span class="tile t-red">${ico("money")}</span><span>Your cost so far</span><b class="nums">£200.00</b></div><div class="c-demo-pro"><div>${ico("money")}Your estimate <b class="nums">£540–£690</b><span class="chip t-green">Fits</span></div></div>
      <div class="c-demo-row"><span class="tile t-yellow">${ico("dates")}</span><span>Palermo, 2 nights</span><b class="nums">Sun 12</b></div><div class="c-demo-pro"><div class="c-sky">${["Sun", "Mon", "Tue", "Wed", "Thu"].map((d, i) => `<span>${d}${ico("sun", 18)}<b class="nums">${[27, 28, 26, 27, 25][i]}°</b></span>`).join("")}</div></div>
      <div class="c-demo-row"><span class="tile t-blue">${ico("packing")}</span><span>Your packing</span><b class="nums">3 things</b></div><div class="c-demo-pro"><div class="c-adds">${["Swimmers", "Sun hat", "Walking shoes", "Light layer", "After sun"].map((x) => `<span>${ico("plus", 11)}${x}</span>`).join("")}</div></div></div>
      ${priceCard()}</div>
    <div class="c-pro-lists"><div><h3>In Pro now</h3>${proNow()}</div><div><h3>Coming soon to Pro</h3>${proSoon()}</div></div></div></section>`;

const faq = `<section class="c-faq"><div class="wrap"><h2>Before you ask</h2><div class="c-flips">${FAQ.map((f) => `<button type="button" class="c-flip t-${f.tone}" data-flip aria-pressed="false"><span class="c-front">${ico(f.icon, 40)}<b>${f.q}</b></span><span class="c-back" aria-hidden="true">${f.a}</span></button>`).join("")}</div></div></section>`;
const close = `<section class="c-close" id="start"><div class="wrap"><h2>Where to, then?</h2><form class="c-final" data-final><div class="c-final-map" data-final-map></div><div class="c-final-body"><label for="c-dest">Trip</label><input id="c-dest" maxlength="24" autocomplete="off"><dl data-final-facts></dl></div><div class="c-final-go"><button type="submit" class="b b-main">Start this trip</button><span>Free for the whole group</span></div></form></div></section>`;
const dock = `<aside class="c-dock" data-dock aria-label="Your trip so far"><div data-dock-facts></div>${cta("Start this trip")}</aside>`;

function game(root) {
  const trip = { place: null, start: null, order: [], inn: null };
  const stage = $("[data-stage]", root);
  const tabs = $$("[data-tab]", root);
  let step = 0;
  let agreed = () => {};
  const span = () => trip.start === null ? null : `${trip.start} – ${trip.start + 7} Sep`;
  const each = () => trip.inn ? pounds(960 / trip.inn.size) : null;
  const free = (d) => Math.min(...HEAT.slice(d - 1, d + 7));
  const facts = () => {
    const list = [["Where", trip.place], ["When", span()], ["Route", trip.order.length > 1 ? `${trip.order.length} stops` : null], ["Each", each()]];
    const row = list.map(([k, v]) => `<div class="${v ? "set" : ""}"><dt>${k}</dt><dd>${v || "Open"}</dd></div>`).join("");
    $("[data-dock-facts]", root).innerHTML = `<dl>${row}</dl>`;
    $("[data-final-facts]", root).innerHTML = row.replace(/^<div.*?<\/div>/, "") + `<div class="set"><dt>Who</dt><dd>${face(YOU, 24)}</dd></div>`;
    const input = $("#c-dest", root);
    if (trip.place && (!input.value || PLACES[input.value])) input.value = trip.place;
    const p = PLACES[trip.place || "Sicily"];
    $("[data-final-map]", root).innerHTML = trip.place ? routeMap(p.map, { tone: "green", label: `${trip.place} on a map`, crop: p.crop }) : `<svg class="c-blank" viewBox="0 0 28 22" aria-hidden="true"><path d="M3.4 16.5 7 12.9 10.6 16.5M10.4 10 14 6.4 17.6 10M17.4 16.5 21 12.9 24.6 16.5"/></svg>`;
    $("[data-final-map]", root).classList.add("in");
  };
  const go = (n) => { agreed(); step = n; draw(); };
  const next = (label = "Next") => `<button type="button" class="b b-main" data-next>${label}</button>`;
  const VIEWS = [
    () => `<p class="c-ask">Pick a place. The group’s waiting.</p><div class="c-places">${Object.entries(PLACES).map(([n, p]) => `<button type="button" class="c-place" data-place="${n}" aria-pressed="${trip.place === n}"><svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p.art}</svg><b>${n}</b><span class="c-votes"></span></button>`).join("")}</div><div class="c-foot"><span data-verdict aria-live="polite"></span></div>`,
    () => `<p class="c-ask">Slide the week until everyone’s free.</p><div class="c-week month">${monthHead}${HEAT.map((h, i) => `<span class="h${Math.min(5, h)}" data-day="${i + 1}">${i + 1}</span>`).join("")}</div><input class="c-range" type="range" min="1" max="23" value="${trip.start || 2}" aria-label="First day of the trip" id="c-range"><div class="c-foot"><span class="c-free" data-free></span>${next()}</div>`,
    () => { const m = PLACES[trip.place || "Sicily"]; return `<p class="c-ask">Tap the stops in the order you fancy.</p><div class="c-draw"><svg class="map t-green" viewBox="${m.crop}" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Stops"><path class="map-near" d="${m.map.near}"/><path class="map-home" d="${m.map.home}"/><path class="c-route-line" data-game-line/>${m.map.stops.map((s, i) => `<g class="c-node" data-node="${i}" tabindex="0" role="button" aria-label="${s.name}" transform="translate(${s.x} ${s.y})"><circle class="hit" r="18"/><circle class="dot" r="12"/><text y="4"></text><text class="name" y="${s.y > 200 ? -19 : 28}">${s.name}</text></g>`).join("")}</svg></div><div class="c-foot"><span data-stops aria-live="polite"></span>${next()}</div>`; },
    () => `<p class="c-ask">The flat’s <span class="nums">£960.00</span>. Who’s in?</p><div class="c-heads">${PEOPLE.map((p, i) => `<button type="button" data-head="${i}" aria-pressed="${trip.inn.has(i)}">${face(p, 58)}<span>${p.name}</span></button>`).join("")}</div><p class="c-each"><b class="nums" data-each></b> each</p><div class="c-foot"><span>Priya paid. Floc does the sums.</span>${next("Print the trip")}</div>`,
    () => `<div class="c-print"><div class="c-slot"></div><div class="c-paper"><div class="c-paper-map in">${routeMap({ ...PLACES[trip.place].map, stops: trip.order.length > 1 ? trip.order.map((i) => PLACES[trip.place].map.stops[i]) : PLACES[trip.place].map.stops }, { tone: "green", label: `Your route in ${trip.place}`, crop: PLACES[trip.place].crop })}</div><div class="c-paper-body"><b>${trip.place}</b><span class="nums">${span()} · 7 nights</span>${faces(PEOPLE.filter((_, i) => trip.inn.has(i)), 28)}<span><b class="nums">${each()}</b> each for the flat</span></div></div></div><div class="c-foot"><button type="button" class="b" data-again>${ico("replay")}Go again</button>${cta("Start this trip")}</div>`,
  ];
  const votes = (name) => {
    const box = $(`[data-place="${name}"] .c-votes`, stage);
    const friends = PEOPLE.slice(0, 5);
    box.innerHTML = [YOU, ...friends].map((p, i) => `<span style="--i:${i}">${face(p, 28)}</span>`).join("");
    $("[data-verdict]", stage).innerHTML = `<b>${name} it is.</b> All 6 agree.`;
  };
  function draw() {
    tabs.forEach((t, i) => { t.setAttribute("aria-pressed", String(i === step)); t.classList.toggle("done", [trip.place, trip.start, trip.order.length > 1, step > 3][i] ? true : false); t.disabled = i > 0 && !trip.place; });
    if (step >= 3 && !trip.inn) trip.inn = new Set(PEOPLE.map((_, i) => i));
    stage.innerHTML = VIEWS[step]();
    stage.dataset.step = step;
    if (step === 1) { if (trip.start === null) trip.start = 2; week(); }
    if (step === 2) nodes();
    if (step === 3) sum();
    if (step === 4) later(still() ? 0 : 900, () => confetti($(".c-game", root), stage.clientWidth / 2, 160, 70));
    facts();
  }
  function week() {
    $$("[data-day]", stage).forEach((d) => d.classList.toggle("on", +d.dataset.day >= trip.start && +d.dataset.day <= trip.start + 7));
    const n = free(trip.start);
    const all = n === 6;
    $(".c-week", stage).classList.toggle("jackpot", all);
    $("[data-free]", stage).innerHTML = `<b>${n} of 6 free</b>${all ? " That’s the one." : ""}`;
  }
  function nodes() {
    const m = PLACES[trip.place || "Sicily"].map;
    $$("[data-node]", stage).forEach((n) => { const k = trip.order.indexOf(+n.dataset.node); n.classList.toggle("on", k >= 0); $("text", n).textContent = k >= 0 ? k + 1 : ""; });
    $("[data-game-line]", stage).setAttribute("d", trip.order.length > 1 ? routePath(trip.order.map((i) => m.stops[i])) : "M0 0");
    $("[data-stops]", stage).innerHTML = trip.order.length ? `<b>${trip.order.map((i) => m.stops[i].name).at(-1)}</b> added` : `${m.stops.length} stops to choose from`;
  }
  function sum() { const e = $("[data-each]", stage); e.textContent = each(); if (!still()) e.animate([{ transform: "translateY(-0.4em) scale(1.12)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); }
  const toggle = (n) => { trip.order = trip.order.includes(n) ? trip.order.filter((x) => x !== n) : [...trip.order, n]; nodes(); facts(); };
  on(stage, "click", (e) => {
    const t = (sel) => e.target.closest(sel);
    if (t("[data-place]")) {
      agreed();
      const name = t("[data-place]").dataset.place;
      if (trip.place !== name) trip.order = [];
      trip.place = name;
      $$("[data-place]", stage).forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.place === name)); $(".c-votes", b).innerHTML = ""; });
      votes(name);
      tabs.forEach((b) => { b.disabled = false; });
      facts();
      agreed = later(2300, () => go(1));
    } else if (t("[data-next]")) { if (step === 2 && trip.order.length < 2) { trip.order = PLACES[trip.place].map.stops.map((_, i) => i).slice(0, 4); nodes(); facts(); later(still() ? 0 : 700, () => go(3)); } else go(step + 1); }
    else if (t("[data-node]")) toggle(+t("[data-node]").dataset.node);
    else if (t("[data-head]")) { const b = t("[data-head]"); const i = +b.dataset.head; if (trip.inn.has(i) && trip.inn.size > 1) trip.inn.delete(i); else trip.inn.add(i); b.setAttribute("aria-pressed", String(trip.inn.has(i))); sum(); facts(); }
    else if (t("[data-again]")) { trip.place = null; trip.start = null; trip.order = []; trip.inn = null; go(0); }
  });
  on(stage, "input", (e) => { if (e.target.matches("#c-range")) { const was = free(trip.start); trip.start = +e.target.value; week(); facts(); if (free(trip.start) === 6 && was < 6) confetti($(".c-game", root), stage.clientWidth / 2, 240, 26); } });
  on(stage, "keydown", (e) => { const n = e.target.closest("[data-node]"); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggle(+n.dataset.node); } });
  tabs.forEach((t) => on(t, "click", () => go(+t.dataset.tab)));
  draw();
  onScroll(() => { const start = $("#start", root).getBoundingClientRect().top; $("[data-dock]", root).classList.toggle("up", Boolean(trip.place) && scrollY > $(".c-hero", root).clientHeight * 0.8 && start > innerHeight * 0.75); });
}

function slots(root) {
  const cells = { place: TRIPS.map((t) => shortPlace(t.country)), nights: TRIPS.map((t) => t.nights), price: TRIPS.map((t) => t.price.replace(".00", "")) };
  const laps = 6;
  const strips = $$("[data-reel]", root);
  strips.forEach((s) => { s.innerHTML = Array.from({ length: laps + 1 }, () => cells[s.dataset.reel]).flat().map((v) => `<b>${v}</b>`).join(""); });
  let at = 2;
  let busy = false;
  const rest = (i) => strips.forEach((s) => { s.style.transition = "none"; s.style.transform = `translateY(calc(var(--cell) * ${-i}))`; });
  const won = () => { const t = TRIPS[at]; $("[data-won]", root).innerHTML = `<div class="c-prize in"><div class="c-prize-map">${routeMap(t.map, { tone: REGION_TONE[t.region], label: `The ${t.title} route` })}</div><div><b>${t.title}</b><ul>${t.highlights.map((h) => `<li>${ico("check")}${h}</li>`).join("")}</ul><p class="nums">${t.nights} nights · from ${t.price}</p>${cta("Start this trip")}</div></div>`; };
  const spin = () => {
    if (busy) return;
    const next = (at + 1 + Math.floor(Math.random() * 5)) % 6;
    if (still()) { at = next; rest(at); won(); return; }
    busy = true;
    $(".c-machine", root).classList.add("pull");
    rest(at);
    void strips[0].offsetWidth;
    strips.forEach((s, i) => { s.style.transition = `transform ${1.3 + i * 0.55}s cubic-bezier(0.15, 0.75, 0.2, 1.02)`; s.style.transform = `translateY(calc(var(--cell) * ${-(6 * (laps - 1) + next)}))`; });
    later(500, () => $(".c-machine", root).classList.remove("pull"));
    later(2500, () => { at = next; busy = false; rest(at); won(); const m = $(".c-slots", root); confetti(m, m.clientWidth / 2, 330, 50); });
  };
  rest(at);
  won();
  $$("[data-spin]", root).forEach((b) => on(b, "click", spin));
}

function pocket(root) {
  const body = $(".c-app [data-phone]", root);
  const names = ["Dates", "Days", "Money", "Packing"];
  const hold = document.createElement("div");
  hold.innerHTML = phone("money");
  const views = { Days: body.innerHTML, Money: $("[data-phone]", hold).innerHTML };
  const tabs = (name, tone) => views.Days.match(/<div class="ph-tabs">[\s\S]*?<\/div>/)[0].replace('class="on t-green"', 'class=""').replace(new RegExp(`<span class="">(<i>(?:(?!</i>).)*</i>${name})`), `<span class="on t-${tone}">$1`);
  views.Dates = tabs("Dates", "yellow") + screen("when");
  views.Packing = tabs("Packing", "blue") + screen("packing");
  const show = (n) => { body.innerHTML = views[n]; body.classList.add("in"); $$(".ph-tabs span", body).forEach((s) => { s.tabIndex = 0; s.setAttribute("role", "button"); }); };
  const pick = (e) => { const s = e.target.closest(".ph-tabs span"); if (!s) return; $(".c-tap", root)?.remove(); show(names.find((n) => s.textContent.includes(n))); };
  on(body, "click", pick);
  on(body, "keydown", (e) => { if (e.key === "Enter") pick(e); });
  show("Days");
}

export const play = {
  html: () => `${header()}<main>${hero}${bento}${borrow}${app}${pro}${faq}${close}</main>${footer()}${dock}`,
  wire(root) {
    game(root);
    $$("[data-toy]", root).forEach((t) => TOYS[t.dataset.toy].wire(t));
    slots(root);
    pocket(root);
    const sw = $("[data-switch]", root);
    on(sw, "click", () => { const now = sw.getAttribute("aria-checked") !== "true"; sw.setAttribute("aria-checked", String(now)); $("[data-pro]", root).classList.toggle("on", now); });
    $$("[data-flip]", root).forEach((f) => on(f, "click", () => { const now = f.getAttribute("aria-pressed") !== "true"; f.setAttribute("aria-pressed", String(now)); $(".c-front", f).setAttribute("aria-hidden", String(now)); $(".c-back", f).setAttribute("aria-hidden", String(!now)); }));
    on($("[data-final]", root), "submit", (e) => { e.preventDefault(); if (!$("#c-dest", root).value.trim()) return $("#c-dest", root).focus(); const b = $(".c-close", root); confetti(b, b.clientWidth / 2, 320, 80); });
  },
};
