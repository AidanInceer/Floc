import { PEOPLE, PLANS, PRO_NOW, PRO_SOON, YOU, who } from "./data.js";
import { SICILY } from "./maps.js";
import { $, $$, face, faces, ico, on, routeMap } from "./kit.js";

const VOTES = [["Sicily", ["Sam", "Alex", "Maya"]], ["Lisbon", ["Priya", "Jo"]], ["Croatia", ["Kit"]]];
const where = () => `
  <div class="sc-head"><b>Where to</b><span class="chip t-green">${ico("check", 11)}Sicily it is</span></div>
  <ul class="votes">${VOTES.map(([place, by], r) => `
    <li class="${r ? "" : "win"}"><span class="vote-n">${ico("up", 11)}<b class="nums">${by.length}</b></span>
      <span class="vote-main"><b>${place}</b><span class="vote-bar"><i style="--w:${(by.length / 3) * 100}%;--i:${r}"></i></span></span>
      <span class="vote-by">${by.map((n, i) => `<span class="pop" style="--i:${r * 2 + i + 2}">${face(who(n), 24)}</span>`).join("")}</span></li>`).join("")}</ul>`;

export const HEAT = [2, 3, 1, 2, 4, 3, 2, 3, 4, 5, 4, 6, 6, 6, 6, 6, 6, 6, 6, 3, 2, 4, 3, 1, 2, 3, 2, 1, 2, 3];
export const monthHead = ["M", "T", "W", "T", "F", "S", "S"].map((d) => `<b>${d}</b>`).join("") + "<i></i><i></i>";
const when = () => `
  <div class="sc-head"><b>September</b><span class="chip t-green">${ico("check", 11)}All 6 free</span></div>
  <div class="month">${monthHead}${HEAT.map((h, i) => `<span class="h${h}${h === 6 ? " pick" : ""}" style="--i:${h === 6 ? i - 6 : i % 7}">${i + 1}</span>`).join("")}</div>
  <div class="sc-foot">${faces(PEOPLE, 22)}<span class="nums">Sun 12 – Sun 19 Sep</span></div>`;

export const DAY = [
  { at: "10:12", what: "Train to Cefalù", note: "Palermo Centrale · 55 min", icon: "train", tone: "red" },
  { at: "13:00", what: "Beach, La Spiaggia", note: "Jo brings the towels", icon: "sun", tone: "blue" },
  { at: "17:30", what: "Walk up La Rocca", note: "1 hour up · views of the bay", icon: "pin", tone: "blue" },
  { at: "20:30", what: "Ostaria del Duomo", note: "Table for 6 · booked", icon: "eat", tone: "yellow" },
];
const event = (e, i) => `<li class="ev pop" style="--i:${i + 3}"><span class="tile t-${e.tone}">${ico(e.icon)}</span><span class="ev-main"><b>${e.what}</b><small>${e.note}</small></span><span class="nums">${e.at}</span></li>`;
const plan = () => `
  <div class="sc-map">${routeMap(SICILY, { tone: "green", label: "Palermo, Cefalù, Taormina and Syracuse joined on a map of Sicily", crop: "20 20 360 250" })}</div>
  <div class="sc-head"><b>Cefalù</b><span class="nums">Tue 14 Sep</span></div>
  <ul class="events">${DAY.slice(0, 3).map(event).join("")}</ul>`;

export const SPENT = [
  { what: "Flat, Palermo", by: "Priya", cost: 960 },
  { what: "Dinner, Ortigia", by: "Jo", cost: 138 },
  { what: "Car hire", by: "Sam", cost: 102 },
];
export const pounds = (n) => `£${n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const money = () => `
  <div class="sc-head"><b>Each</b><span class="chip t-green">Split 6 ways</span></div>
  <p class="each nums">£200.00</p>
  <ul class="spent">${SPENT.map((s, i) => `<li class="pop" style="--i:${i + 1}">${face(who(s.by), 24)}<span>${s.what}</span><span class="nums">${pounds(s.cost)}</span></li>`).join("")}</ul>
  <div class="owe pop" style="--i:5">${face(YOU, 26)}<span>You owe Priya</span><b class="nums">£200.00</b></div>`;

const KIT = [["Speaker", "Sam"], ["Adapters", "Jo"], ["First aid kit", "Maya"], ["Sun cream", "You"], ["Snorkels", "Kit"]];
const packing = () => `
  <div class="sc-head"><b>Shared things</b><span class="nums">5 of 5</span></div>
  <ul class="pack">${KIT.map(([thing, by], i) => `<li style="--i:${i}"><span class="box"><svg viewBox="0 0 14 14"><path pathLength="1" d="M2.6 7.4 5.6 10.4 11.4 4"/></svg></span><span>${thing}</span><span class="pop" style="--i:${i + 2}">${face(who(by), 24)}</span></li>`).join("")}</ul>`;

const notes = () => `
  <div class="sc-head"><b>Where to eat</b>${faces([who("Jo"), who("Kit")], 22)}</div>
  <div class="note"><p><b>Palermo</b></p><p>Ballarò market for lunch. Go hungry.</p>
    <p class="typing" style="--n:34;--i:1"><span>Arancine from the bar by the station</span><i class="who-2">Jo</i></p>
    <p><b>Syracuse</b></p><p>Granita before the boat, not after.</p>
    <p class="typing" style="--n:31;--i:4"><span>Sunset table on the Ortigia front</span><i class="who-7">Kit</i></p></div>`;

const FILES = [["flight", "blue", "Flight to Palermo", "Sun 12 Sep · 6 passes"], ["packing", "green", "Casa sul Mare, Cefalù", "Tue 14 Sep · 1 night"], ["car", "blue", "Car hire, Taormina", "Wed 15 Sep · Sam drives"], ["files", "yellow", "Greek theatre tickets", "Thu 16 Sep · 6 tickets"]];
const tickets = () => `
  <div class="sc-find">${ico("search")}<span class="typing plain" style="--n:8;--i:1"><span>boarding</span></span></div>
  <ul class="files">${FILES.map(([icon, tone, name, note], i) => `<li class="${i ? "" : "hit"}" style="--i:${i}"><span class="tile t-${tone}">${ico(icon)}</span><span class="ev-main"><b>${name}</b><small>${note}</small></span>${i ? "" : `<span class="chip t-green">Found</span>`}</li>`).join("")}</ul>`;

const SCREENS = { where, when, plan, money, packing, notes, tickets };
export const screen = (key) => `<div class="sc sc-${key}">${SCREENS[key]()}</div>`;

const tabs = (now) => `<div class="ph-tabs">${[["dates", "Dates", "yellow"], ["pin", "Days", "green"], ["money", "Money", "red"], ["packing", "Packing", "blue"]].map(([g, n, t]) => `<span class="${n === now ? `on t-${t}` : ""}"><i>${ico(g)}</i>${n}</span>`).join("")}</div>`;
const phBar = `<div class="ph-bar"><b>Sicily</b><span class="nums">12–19 Sep</span>${faces(PEOPLE.slice(0, 4), 20)}</div>`;
const BAL = [["Priya", "+£760.00"], ["Jo", "−£62.00"], ["Sam", "−£98.00"], ["Alex", "−£200.00"]];
const PH = {
  days: () => `${tabs("Days")}<div class="ph-card t-green"><small class="nums">Tue 14 Sep · Day 3 of 8</small><b>Cefalù</b><small>1 night · Casa sul Mare</small></div><ul class="events">${DAY.map(event).join("")}</ul>`,
  money: () => `${tabs("Money")}<div class="ph-card t-blue"><small>You owe Priya</small><b class="nums">£200.00</b><span class="b b-main b-s">Mark as paid</span></div>
    <ul class="bal">${BAL.map(([n, v], i) => `<li class="pop" style="--i:${i + 2}">${face(who(n), 22)}<span>${n}</span><span class="nums${i ? "" : " up"}">${v}</span></li>`).join("")}</ul>
    <ul class="bal rule">${SPENT.slice(1).map((s) => `<li>${face(who(s.by), 22)}<span>${s.what}</span><span class="nums">${pounds(s.cost)}</span></li>`).join("")}</ul>`,
};
export const phone = (key, cls = "") => `<div class="phone ${cls}"><div class="phone-in">${phBar}<div class="phone-body" data-phone>${PH[key]()}</div></div></div>`;

export const stores = () => `<div class="stores"><span>${ico("app")}App Store<small>soon</small></span><span>${ico("app")}Google Play<small>soon</small></span></div>
  <p class="got-link">${ico("link")}<span><b>Got a trip link?</b> Preview it before signing up.</span></p>`;

const proRow = (p, soon) => `<li><span class="tile ${soon ? "soon" : `t-${p.tone}`}">${ico(p.icon)}</span><span><b>${p.name}</b><small>${p.eg}</small></span></li>`;
export const proNow = () => `<ul class="pro-list">${PRO_NOW.map((p) => proRow(p, false)).join("")}</ul>`;
export const proSoon = () => `<ul class="pro-list">${PRO_SOON.map((p) => proRow(p, true)).join("")}</ul>`;
export const priceCard = () => `
  <div class="price" data-price><p class="price-name">Floc Pro</p>
    <div class="seg" role="group" aria-label="Billing period">${PLANS.map((p) => `<button type="button" data-plan="${p.key}" aria-pressed="${Boolean(p.best)}">${p.label}</button>`).join("")}</div>
    <p class="price-line"><span class="nums" data-price-n></span> <span data-price-per></span></p><p class="price-note" data-price-note></p>
    <a class="b b-getpro" href="#start">Get Pro</a></div>`;
export function wirePrice(root) {
  $$("[data-price]", root).forEach((card) => {
    const show = (key) => {
      const p = PLANS.find((x) => x.key === key);
      $("[data-price-n]", card).textContent = p.price;
      $("[data-price-per]", card).textContent = p.per;
      $("[data-price-note]", card).textContent = p.note;
      $$("[data-plan]", card).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.plan === key)));
    };
    on(card, "click", (e) => { const b = e.target.closest("[data-plan]"); if (b) show(b.dataset.plan); });
    show("year");
  });
}
export { SICILY };
