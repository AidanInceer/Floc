import { $, $$, clamp, ico, inOut, later, on, onScroll, once, pointer, routeMap, still } from "./kit.js";
import { appCopy, borrow, close, footer, header, phones, shores, tour } from "./live.js";
import { TRIPS } from "./maps.js";
import { globe } from "./globe.js";

const EASE = "cubic-bezier(0.2, 0.85, 0.3, 1)";
const REGION = {
  Europe: ["bg-pastel-blue text-pastel-blue-ink", "blue"],
  Asia: ["bg-pastel-red text-pastel-red-ink", "red"],
  Africa: ["bg-pastel-yellow text-pastel-yellow-ink", "yellow"],
  Oceania: ["bg-pen-soft text-pen-deep", "blue"],
};
const short = (country) => {
  const [first, ...rest] = country.split(", ");
  return rest.length ? `${first} +${rest.length}` : first;
};
const arrowClass = "tour-arrow grid size-10 place-items-center rounded-sm border border-rule-strong bg-sheet text-ink-soft";

export const top = (bead) => header.replace(/<\/div><\/header>$/, `${bead}</div></header>`);
export const shoreDown = shores[0];
export const tourBand = `
  <div class="mx-auto w-full max-w-[84rem] px-4 sm:px-6">
    <section class="mt-16"><h2 class="band-title text-center">Everything in one place</h2>
      <div class="tour-stage ${tour.slides[0].stage}" tabindex="0" role="group" aria-roledescription="carousel" aria-label="Features" data-tour>
        <span class="tour-wipe" aria-hidden="true"></span>
        <div class="tour-copy" aria-live="polite"></div>
        <div class="tour-shot" aria-hidden="true">${tour.shot}</div>
      </div>
      <div class="mt-[18px] flex items-center justify-center gap-2.5 tour-nav"><button type="button" class="${arrowClass}" data-step="-1" aria-label="Previous feature">${ico("back", 14)}</button><span class="nums min-w-11 text-center text-sm text-ink-soft" data-count></span><button type="button" class="${arrowClass}" data-step="1" aria-label="Next feature">${ico("arrow", 14)}</button></div>
    </section>
    <section class="mt-24" id="borrow">${borrow}</section>
  </div>`;

function leanOnScroll(shot) {
  if (still()) return;
  onScroll(() => {
    const r = shot.getBoundingClientRect();
    const u = clamp((innerHeight - r.top) / (innerHeight * 0.62));
    shot.style.setProperty("--lean", `${(1 - inOut(u)) * 24}deg`);
  });
}

export function wireTour(app) {
  const stage = $("[data-tour]", app);
  const [wipe, copy, shot] = [$(".tour-wipe", stage), $(".tour-copy", stage), $(".tour-shot", stage)];
  const [tile, tabs, panes] = [$(".tour-tile", shot), $$(".tour-tab", shot), $$(".tour-pane", shot)];
  const washes = tour.slides.map((s) => s.stage);
  let at = 0;
  let turn = 0;
  const fit = () => shot.style.setProperty("--z", (shot.clientWidth / 700).toFixed(3));
  const show = (i, fresh) => {
    const s = tour.slides[i];
    copy.className = `tour-copy ${s.ink}`;
    copy.innerHTML = s.copy;
    copy.firstElementChild.toggleAttribute("data-fresh", fresh);
    panes.forEach((p, k) => { p.dataset.on = String(k === i); p.inert = k !== i; });
    tabs.forEach((t, k) => {
      t.classList.toggle("text-ink", k === s.open);
      t.classList.toggle("text-ink-faint", k !== s.open);
      const glyph = $(".tour-glyph", t);
      glyph.classList.remove(...tour.slides.map((o) => o.ink));
      if (k === s.open) glyph.classList.add(s.ink);
    });
    const g = $(".tour-glyph", tabs[s.open]);
    tile.classList.remove(...tour.slides.map((o) => o.tile));
    tile.classList.add(s.tile);
    tile.style.cssText = `transform: translate(${tabs[s.open].offsetLeft + g.offsetLeft}px, ${tabs[s.open].offsetTop + g.offsetTop}px)`;
    $("[data-count]", app).textContent = `${i + 1} / ${tour.slides.length}`;
  };
  const wash = (el, i) => { el.classList.remove(...washes); el.classList.add(washes[i]); };
  const go = (to, from, dir) => {
    if (to === at) return;
    at = to;
    turn += 1;
    const mine = turn;
    if (still()) { wash(stage, to); show(to, false); return; }
    wash(wipe, to);
    const [b, f] = [stage.getBoundingClientRect(), from?.getBoundingClientRect()];
    const x = f ? f.left + f.width / 2 - b.left : b.width / 2;
    const y = f ? clamp(f.top + f.height / 2 - b.top, 0, b.height) : b.height;
    const sweep = wipe.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(b.width, b.height)}px at ${x}px ${y}px)` }], { duration: 950, easing: EASE, fill: "forwards" });
    const frame = shot.firstElementChild;
    copy.animate([{ opacity: 1 }, { opacity: 0, transform: `translateX(${-18 * dir}px)` }], { duration: 200, easing: "ease-in" });
    frame.animate([{ transform: "none" }, { transform: `translateX(${-60 * dir}px) rotateY(${70 * dir}deg)`, opacity: 0 }], { duration: 230, easing: "ease-in" });
    later(215, () => {
      if (mine !== turn) return;
      show(to, true);
      frame.animate([{ transform: `translateX(${90 * dir}px) rotateY(${-64 * dir}deg)`, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: "none", opacity: 1 }], { duration: 900, easing: EASE });
    });
    sweep.finished.then(() => { if (mine === turn) { wash(stage, to); sweep.cancel(); } }).catch(() => {});
  };
  const step = (d, from) => go((at + d + tour.slides.length) % tour.slides.length, from, d);
  $$("[data-step]", app).forEach((b) => on(b, "click", () => step(+b.dataset.step, b)));
  tabs.forEach((t, k) => on(t, "click", () => { const i = tour.slides.findIndex((s) => s.open === k); if (i >= 0) go(i, t, i > at ? 1 : -1); }));
  on(stage, "keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1, null); } });
  let press = null;
  on(stage, "pointerdown", (e) => { press = e.clientX; });
  on(stage, "pointerup", (e) => { const d = press === null ? 0 : e.clientX - press; press = null; if (Math.abs(d) > 60) step(d < 0 ? 1 : -1, null); });
  fit();
  new ResizeObserver(() => { fit(); show(at, false); }).observe(shot);
  show(0, false);
  leanOnScroll(shot);
}

export function wireBorrow(app) {
  const root = $(".borrow", app);
  const tiles = $$(".borrow-tile", root);
  const [word, start] = [$(".borrow-word", root), $(".borrow-start", root)];
  tiles.forEach((t, i) => {
    const back = document.createElement("span");
    back.className = "borrow-back-map";
    back.setAttribute("aria-hidden", "true");
    back.innerHTML = `${routeMap(TRIPS[i].map, { tone: REGION[TRIPS[i].region][1] }).replace("slice", "meet")}<b>${TRIPS[i].map.stops.length} stops</b>`;
    t.append(back);
  });
  let turned = () => {};
  const onPick = (i) => {
    const t = TRIPS[i];
    turned();
    tiles.forEach((el, k) => { el.classList.remove("is-turned"); $(".borrow-chip", el).setAttribute("aria-current", String(k === i)); });
    word.className = `borrow-word transition-colors duration-500 ${REGION[t.region][0]}`;
    word.innerHTML = `<span class="borrow-roll">${short(t.country)}</span>`;
    start.firstChild.textContent = `Start from ${short(t.country)} `;
    if (!still()) turned = later(2300, () => tiles[i].classList.add("is-turned"));
  };
  const g = globe($(".borrow-globe", root), { onPick });
  tiles.forEach((el, i) => {
    on($(".borrow-chip", el), "click", () => g.show(i));
    on($(".borrow-deeper", el), "click", () => { g.show(i); turned(); tiles.forEach((o) => o.classList.remove("is-turned")); el.classList.add("is-turned"); });
  });
  const spin = $$(".borrow-bar button", root);
  on(spin[0], "click", () => { const held = g.hold(); spin[0].setAttribute("aria-pressed", String(held)); spin[0].innerHTML = ico(held ? "play" : "pause"); });
  let last = 0;
  on(spin[1], "click", () => { last = (last + 1 + Math.floor(Math.random() * 5)) % 6; g.show(last); });
  once([$(".borrow-stage", root)], (el) => el.classList.add("is-in"), 0.25);
}

const block = (html, cls) => `<div class="p-block ${cls}">${Array.from({ length: 9 }, (_, i) => `<i style="--n:${i}"></i>`).join("")}<div class="p-front">${html}</div></div>`;
const PINGS = [["Jo", 2, "claimed the adapters"], ["Maya", 6, "is free 12 – 19 Sep"], ["Kit", 7, "voted Sicily"], ["Sam", 4, "added Car hire, £102.00"]];
export const pocket = `
  <section class="overflow-hidden border-t border-rule px-4 py-24 sm:px-6"><div class="mx-auto grid max-w-[72rem] items-center gap-16 xl:grid-cols-[580px_minmax(0,1fr)] pocket">
    <div class="phones" data-phones role="img" aria-label="Floc on a phone: a day's plan in Cefalù, and what you owe">${block(phones[0], "one")}${block(phones[1], "two")}
      <ul class="pings">${PINGS.map(([n, tone, t], i) => `<li style="--i:${i}"><span class="who who-${tone}">${n.slice(0, 2)}</span><span><b>${n}</b> ${t}</span></li>`).join("")}</ul></div>
    <div>${appCopy}</div>
  </div></section>`;

export function wirePocket(app) {
  const box = $("[data-phones]", app);
  once([box], () => { box.classList.add("in"); later(1400, () => box.classList.add("is-live")); }, 0.2);
  if (still()) return;
  pointer(box, (at, clock) => {
    box.style.setProperty("--ry", `${at.x * 26 + Math.sin(clock / 2300) * 5}deg`);
    box.style.setProperty("--rx", `${-at.y * 14 + Math.cos(clock / 2900) * 2.5}deg`);
  });
}

export const closing = `${shores[1]}${close.replace("closing-ticket ", "closing-ticket is-waiting ").replace("<section ", '<section id="start" ')}${footer}`;

export function wireClosing(app) {
  const ticket = $(".closing-ticket", app);
  const field = $("input", ticket);
  const stub = ticket.lastElementChild;
  once([ticket], () => ticket.classList.remove("is-waiting"), 0.35);
  const tear = () => {
    if (!field.value.trim()) { field.focus(); return; }
    ticket.classList.add("is-torn");
    later(1500, () => ticket.classList.remove("is-torn"));
  };
  on($("a", stub), "click", (e) => { e.preventDefault(); tear(); });
  on(field, "keydown", (e) => { if (e.key === "Enter") tear(); });
}
