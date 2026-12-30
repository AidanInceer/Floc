import { $, $$, later, still } from "./kit.js";
import { cards } from "./live.js";

const STOP = new WeakMap();
const EACH = ["£0.00", "£160.00", "£177.00", "£200.00"];
const CASTS = [1, 0, 2, 1, 0, 1];
export const NAMES = ["votes", "dates", "ticket", "money", "pack"];
export const card = (name) => cards[name];

const PLAYS = {
  votes(el, at) {
    const rows = $$(".deck-vote-row", el).map((r) => ({ all: $$(".deck-block", r), count: $(".text-right", r) }));
    const got = rows.map(() => 0);
    rows.forEach((r) => {
      r.want = +(r.count.dataset.want ??= r.count.textContent.trim());
      r.all.forEach((b) => b.classList.remove("is-on"));
      r.count.textContent = "0";
    });
    CASTS.forEach((r, i) => at(220 + i * 260, () => {
      const row = rows[r];
      if (got[r] >= row.want) return;
      row.all[got[r]].classList.add("is-on");
      got[r] += 1;
      row.count.textContent = String(got[r]);
    }));
    at(2000, () => rows.forEach((r) => {
      r.all.forEach((b, i) => b.classList.toggle("is-on", i < r.want));
      r.count.textContent = String(r.want);
    }));
  },
  dates(el, at) {
    const month = $(".deck-month", el);
    const picked = $$(".deck-day", el).filter((d) => d.dataset.pick || d.classList.contains("is-picked"));
    picked.forEach((d) => { d.dataset.pick = "1"; d.classList.remove("is-picked"); });
    month.classList.remove("is-agreed");
    at(350, () => { month.classList.add("is-agreed"); picked.forEach((d) => d.classList.add("is-picked")); });
  },
  ticket(el, at) {
    const [route, stamp] = [$(".deck-route", el), $(".deck-stamp", el)];
    route.classList.remove("is-drawn");
    stamp.classList.remove("is-on");
    at(300, () => route.classList.add("is-drawn"));
    at(1700, () => stamp.classList.add("is-on"));
  },
  money(el, at) {
    const box = $(".deck-money-card", el);
    const rows = $$(".deck-expense", el);
    const each = $(".deck-each", el);
    box.classList.remove("is-settled");
    rows.forEach((r) => r.classList.remove("is-on"));
    each.textContent = EACH[0];
    rows.forEach((r, i) => at(260 + i * 420, () => {
      r.classList.add("is-on");
      each.innerHTML = `<span class="deck-roll">${EACH[i + 1]}</span>`;
    }));
    at(1900, () => box.classList.add("is-settled"));
  },
  pack(el, at) {
    const reels = $(".deck-reels", el);
    reels.classList.remove("is-on");
    at(80, () => reels.classList.add("is-on"));
  },
};

export function play(el, name) {
  if (still()) return;
  STOP.get(el)?.forEach((stop) => stop());
  const stops = [];
  STOP.set(el, stops);
  PLAYS[name](el, (ms, fn) => stops.push(later(ms, fn)));
}
