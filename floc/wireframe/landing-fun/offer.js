import { $, $$, every, ico, on, once, pointer, still } from "./kit.js";
import { faq, pro } from "./live.js";
import { FAQ, PLANS } from "./data.js";

const row = (a, b, cls = "") => `<p class="d-row ${cls}"><span>${a}</span><span class="nums">${b}</span></p>`;
const DAYS = [["Sun", 27], ["Mon", 28], ["Tue", 26], ["Wed", 24], ["Thu", 25]];
const DEMOS = [
  `<b>Your cost</b><p class="d-big nums">£412.00</p><span class="d-bar"><i></i></span>${row("Your budget", "£500.00")}${row("Left to spend", "£88.00", "d-strong")}`,
  `<b>Palermo, your dates</b><span class="d-days">${DAYS.map(([d, t], i) => `<span style="--i:${i}"><small>${d}</small>${ico("sun", 20)}<b class="nums">${t}°</b></span>`).join("")}</span>${row("Warmest day", "Mon, 28°")}`,
  `<b>Your packing list</b><ul class="d-list">${["2 swimwear", "Sun hat", "Etna jacket", "Walking shoes"].map((t, i) => `<li style="--i:${i}">${ico("check", 14)}<span>${t}</span></li>`).join("")}</ul>`,
  `<b>Flights LGW–PMO.pdf</b><ul class="d-fields">${[["Flight", "Gatwick to Palermo"], ["Day", "Sun 12 Sep"], ["Leaves", "07:25"]].map(([k, v], i) => `<li style="--i:${i}"><small>${k}</small><span class="nums">${v}</span></li>`).join("")}</ul>`,
  `<b>Your own space</b><span class="d-files">${["Insurance.pdf", "Passport.jpg", "Etna.png"].map((t, i) => `<span style="--i:${i}">${ico("files", 14)}${t}</span>`).join("")}</span>`,
];
const priceCard = `
  <div class="pro-card grid gap-4 rounded-md bg-sheet p-[22px] text-ink shadow-raised" data-pro-card>
    <p class="text-[16px] font-bold">Floc Pro</p>
    <div class="pro-track" role="group" aria-label="Billing period">${PLANS.map((p) => `<button type="button" data-plan="${p.key}" aria-pressed="${!!p.best}">${p.label}${p.best ? '<span class="pro-best">Best value</span>' : ""}</button>`).join("")}</div>
    <div class="grid">${PLANS.map((p) => `<div class="pro-price${p.best ? " is-on" : ""}" data-price="${p.key}" aria-hidden="${!p.best}"><p><span class="nums text-[34px] tracking-[-0.02em]">${p.price}</span> <span class="text-[15px] text-ink-soft">${p.per}</span></p><p class="mt-1 text-[13px] text-ink-faint">${p.note}</p></div>`).join("")}</div>
    <a class="lift inline-flex h-11 items-center justify-center rounded-sm bg-pro-mark font-semibold text-pro" href="#start">Get Pro</a>
  </div>`;

export const proBand = () => {
  const cut = pro.search(/<div class="grid gap-4 rounded-md bg-sheet p-\[22px\]/);
  const end = pro.indexOf("</a></div>", cut) + "</a></div>".length;
  let n = 0;
  const list = pro.slice(0, cut).replace(/<li class="flex items-start gap-3">/g, () => `<li class="pro-pick" data-pick="${n++}">`);
  return `${list}<div class="pro-side" data-pro-side><div class="pro-demo" aria-hidden="true">${DEMOS.map((d, i) => `<div class="pro-face tone-${["red", "yellow", "blue", "green", "grey"][i]}">${d}</div>`).join("")}</div>${priceCard}</div>${pro.slice(end)}`;
};

export function wirePro(app) {
  const side = $("[data-pro-side]", app);
  const [picks, faces] = [$$("[data-pick]", app), $$(".pro-face", side)];
  let at = 0;
  let held = false;
  const show = (i) => {
    at = i;
    picks.forEach((p, k) => p.classList.toggle("is-on", k === i));
    faces.forEach((f, k) => { f.classList.toggle("is-on", k === i); f.classList.toggle("is-past", k < i); });
  };
  picks.forEach((p, i) => {
    on(p, "pointerenter", (e) => { if (e.pointerType === "mouse") { held = true; show(i); } });
    on(p, "pointerleave", () => { held = false; });
    on(p, "click", () => show(i));
  });
  once([side], () => { show(0); if (!still()) every(3600, () => held || show((at + 1) % faces.length)); }, 0.3);
  $$("[data-plan]", side).forEach((b) => on(b, "click", () => {
    $$("[data-plan]", side).forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    $$("[data-price]", side).forEach((p) => { const is = p.dataset.price === b.dataset.plan; p.classList.toggle("is-on", is); p.setAttribute("aria-hidden", String(!is)); });
  }));
  if (!still()) pointer(side, (p, clock) => {
    side.style.setProperty("--ry", `${p.x * 14 + Math.sin(clock / 2600) * 2.5}deg`);
    side.style.setProperty("--rx", `${-p.y * 8 + Math.cos(clock / 3100) * 1.5}deg`);
  });
}

const PICTURES = [
  `<small>Everyone on the trip</small><p class="q-big nums">£0.00</p><span class="q-faces">${["Pr", "Sa", "Jo", "Al", "Ma", "Ki"].map((n, i) => `<i class="who who-${[1, 4, 2, 3, 6, 7][i]}" style="--i:${i}">${n}</i>`).join("")}</span>`,
  `<small>floc.app/join/sicily</small><p class="q-line"><i class="who who-6">Ma</i><b>Maya</b></p><span class="q-chips"><i style="--i:0">${ico("check")}Voted Sicily</i><i style="--i:1">${ico("check")}12 – 19 Sep</i></span><p class="q-foot">No account</p>`,
  `<small>Booked on the hotel’s own site</small><p class="q-line">${ico("files", 26)}<b>Flat in Palermo.pdf</b></p><span class="q-chips"><i style="--i:0">2 nights</i><i style="--i:1">Sam added it</i></span>`,
  `<small>You pay each other</small><p class="q-pay"><i class="who who-4">Sa</i><span class="q-track"><b class="nums">£98.00</b></span><i class="who who-1">Pr</i></p><p class="q-foot">Floc keeps the count</p>`,
  `<small>Only you see it</small><p class="q-line">${ico("sun", 26)}<b>Pro</b></p><span class="q-chips">${["Cost estimate", "Forecast", "Packing list", "Bookings", "Files"].map((t, i) => `<i style="--i:${i}">${t}</i>`).join("")}</span>`,
];
const TONES = ["yellow", "blue", "red", "green", "pro"];

export const askList = faq.replace('id="landing-faq-heading">Before you ask</h2>', `id="landing-faq-heading">Before you ask</h2><div class="q-stage" data-q aria-hidden="true">${PICTURES.map((p, i) => `<div class="q-card tone-${TONES[i]}">${p}</div>`).join("")}</div>`).replace("landing-faq-wrap", "landing-faq-wrap has-stage");

export function wireAskList(app) {
  const [rows, cards] = [$$(".landing-faq-row", app), $$(".q-card", app)];
  const show = (i) => cards.forEach((c, k) => {
    const back = (k - i + cards.length) % cards.length;
    c.style.setProperty("--b", back);
    c.classList.toggle("is-on", back === 0);
  });
  rows.forEach((r, i) => on(r, "toggle", () => r.open && show(i)));
  show(0);
}

export const askDoors = `
  <section class="bg-sheet ask-doors"><h2 class="band-title">Before you ask</h2>
    <div class="doors">${FAQ.map((f, i) => `<div class="door tone-${TONES[i]}${i ? "" : " is-open"}"><button type="button" aria-expanded="${!i}" data-door><span class="door-tile">${ico(f.icon, 18)}</span><b>${f.q}</b></button><div class="door-in"><p>${f.a}</p><div class="door-pic" aria-hidden="true">${PICTURES[i]}</div></div></div>`).join("")}</div>
  </section>`;

export function wireAskDoors(app) {
  const doors = $$(".door", app);
  const sync = () => doors.forEach((d) => { const open = d.classList.contains("is-open"); $("button", d).setAttribute("aria-expanded", String(open)); $(".door-in", d).inert = !open; });
  doors.forEach((d) => on($("button", d), "click", () => { doors.forEach((o) => o.classList.toggle("is-open", o === d)); sync(); }));
  sync();
}
