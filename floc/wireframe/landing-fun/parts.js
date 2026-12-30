import { FAQ, REGION_TONE, shortPlace, who } from "./data.js";
import { TRIPS } from "./maps.js";
import { $, $$, clamp, cta, face, ico, later, loop, mix, on, routeMap, still } from "./kit.js";
import { phone, priceCard, proNow, proSoon, stores } from "./screens.js";

const card = (t, i) => `
  <button class="a-card" type="button" data-card="${i}" aria-pressed="${i === 0}"><span class="a-card-map">${routeMap(t.map, { tone: REGION_TONE[t.region], label: `The ${t.title} route` })}</span>
    <span class="a-card-body"><small>${shortPlace(t.country)}</small><b>${t.title}</b><span class="nums">${t.nights} nights · ${t.price}</span></span></button>`;
export const borrow = (globe = "") => `
  <section class="a-borrow" id="borrow"><div class="wrap"><h2>Someone’s already planned it</h2><p class="lede">A finished route to start from. Change anything.</p></div>
    ${globe}<div class="a-hand" data-hand data-in>${TRIPS.map(card).join("")}</div>
    <div class="wrap a-picked"><p data-picked aria-live="polite"></p><div class="acts">${cta("Start this trip")}<button class="b" type="button" data-deal>${ico("replay")}Deal again</button></div></div>
  </section>`;

const block = (key, cls) => `<div class="p-block ${cls}">${Array.from({ length: 9 }, (_, i) => `<i style="--z:${i}"></i>`).join("")}${phone(key)}</div>`;
const PINGS = [["Jo", "claimed the adapters"], ["Maya", "is free 12 – 19 Sep"], ["Kit", "voted Sicily"], ["Sam", "added Car hire, £102.00"]];
export const pocket = (solid = false) => `
  <section class="a-app"><div class="wrap a-app-in">
    <div class="a-app-copy" ><h2>The plan in your pocket.</h2><p class="lede">Each day’s plan, who owes who and what to bring. On the web now; the apps are coming.</p>${stores()}</div>
    <div class="a-phones${solid ? " solid" : ""}" data-in${solid ? " data-solid" : ""}>${solid ? block("days", "one") + block("money", "two") : phone("days", "one") + phone("money", "two")}<ul class="a-pings">${PINGS.map(([n, t], i) => `<li style="--i:${i}">${face(who(n), 28)}<span><b>${n}</b> ${t}</span></li>`).join("")}</ul></div>
  </div></section>`;

export const pro = `
  <section class="a-pro-band"><div class="wrap"><div class="a-pro-grid"><div><h2>Pro, for anyone who wants it.</h2><p class="lede">Everyone on the trip uses Floc free. Pro adds tools that only you see.</p>
    <h3>In Pro now</h3>${proNow()}</div>${priceCard()}</div><h3>Coming soon to Pro</h3>${proSoon()}</div></section>`;

export const flips = `<section class="c-faq"><div class="wrap"><h2>Before you ask</h2><div class="c-flips">${FAQ.map((f) => `<button type="button" class="c-flip t-${f.tone}" data-flip aria-pressed="false"><span class="c-front">${ico(f.icon, 40)}<b>${f.q}</b></span><span class="c-back" aria-hidden="true">${f.a}</span></button>`).join("")}</div></div></section>`;

export function hand(root, onPick = () => {}) {
  const cards = $$("[data-card]", root);
  const box = $("[data-hand]", root);
  let order = cards.map((_, i) => i);
  let picked = 0;
  const lay = () => {
    order.forEach((c, seat) => cards[c].style.setProperty("--s", seat - 2.5));
    cards.forEach((c, i) => c.setAttribute("aria-pressed", String(i === picked)));
    const t = TRIPS[picked];
    $("[data-picked]", root).innerHTML = `<b>${t.title}</b><span>${t.highlights.join(" · ")}</span><span class="nums">${t.nights} nights · from ${t.price} each · best ${t.best}</span>`;
    onPick(picked);
  };
  on(box, "click", (e) => { const c = e.target.closest("[data-card]"); if (c) { picked = +c.dataset.card; lay(); } });
  on($("[data-deal]", root), "click", () => {
    box.classList.add("dealing");
    later(still() ? 0 : 420, () => {
      order = order.map((c) => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map(([, c]) => c);
      picked = order[Math.floor(Math.random() * 6)];
      lay();
      box.classList.remove("dealing");
    });
  });
  lay();
  return (i) => { if (i !== picked) { picked = i; lay(); } };
}

export function wireFlips(root) {
  $$("[data-flip]", root).forEach((f) => on(f, "click", () => {
    const now = f.getAttribute("aria-pressed") !== "true";
    f.setAttribute("aria-pressed", String(now));
    $(".c-front", f).setAttribute("aria-hidden", String(now));
    $(".c-back", f).setAttribute("aria-hidden", String(!now));
  }));
}

export function tilt(root) {
  const box = $("[data-solid]", root);
  if (!box || still()) return;
  let [x, y, tx, ty] = [0, 0, 0, 0];
  on(window, "pointermove", (e) => { if (e.pointerType === "mouse") [tx, ty] = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]; });
  loop(box, (clock, dt) => {
    const k = clamp(dt * 4);
    x = mix(x, tx, k);
    y = mix(y, ty, k);
    box.style.setProperty("--ry", `${x * 26 + Math.sin(clock / 2300) * 5}deg`);
    box.style.setProperty("--rx", `${-y * 14 + Math.cos(clock / 2900) * 2.5}deg`);
  });
}
