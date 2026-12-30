import { $, $$, clamp, every, ico, inOut, later, mix, narrow, on, pointer, routePath, still } from "./kit.js";
import { card, play } from "./beats.js";
import { SICILY } from "./maps.js";

const line = routePath(SICILY.stops);
const SHEETS = [
  { key: "map", tab: "The route", icon: "pin", tone: "blue", html: `<svg viewBox="0 30 400 242" class="layer-art" aria-hidden="true"><path class="fold-land" d="${SICILY.home}"/><path class="fold-case" d="${line}"/><path class="fold-route" pathLength="1" d="${line}"/>${SICILY.stops.map((s, i) => `<g class="fold-stop" transform="translate(${s.x} ${s.y})"><circle r="8"/><text y="3.4">${i + 1}</text></g>`).join("")}</svg>` },
  { key: "pack", tab: "Packing", icon: "packing", tone: "red" },
  { key: "money", tab: "Money", icon: "money", tone: "green" },
  { key: "dates", tab: "Dates", icon: "dates", tone: "blue" },
  { key: "votes", tab: "Where to", icon: "local", tone: "yellow" },
];
const TILT = { x: 56, z: -38 };

export const layersHero = {
  side: true,
  html: () => `<div class="hero-stage layer-stage" data-stage><div class="layer-space" data-space>
    ${SHEETS.map((s, i) => `<div class="layer" data-layer="${i}"><div class="layer-sheet layer-${s.key}">${[3, 2, 1].map((n) => `<i class="layer-edge layer-edge-${s.tone}" style="--n:${n}"></i>`).join("")}<div class="layer-face">${s.html ?? card(s.key)}</div></div></div>`).join("")}
    </div></div>
    <div class="layer-tabs" role="group" aria-label="Lift out one part of the trip">${[...SHEETS.keys()].reverse().map((i) => `<button type="button" data-pull="${i}" aria-pressed="false"><span class="layer-tile bg-pastel-${SHEETS[i].tone} text-pastel-${SHEETS[i].tone}-ink">${ico(SHEETS[i].icon, 14)}</span>${SHEETS[i].tab}</button>`).join("")}</div>`,
  wire(app) {
    const stage = $("[data-stage]", app);
    const [space, layers, tabs] = [$("[data-space]", stage), $$("[data-layer]", stage), $$("[data-pull]", app)];
    const out = layers.map(() => 0);
    let pulled = -1;
    const place = (clock, at, dt) => {
      const scale = narrow() ? Math.min(stage.clientWidth / 560, 0.76) : Math.min(stage.clientWidth / 660, 1);
      const [tx, tz] = [TILT.x - at.y * 10, TILT.z + at.x * 18];
      space.style.transform = `scale(${scale}) rotateX(${tx}deg) rotateZ(${tz}deg)`;
      layers.forEach((l, i) => {
        out[i] = mix(out[i], i === pulled ? 1 : 0, clamp(dt * 5));
        const o = inOut(out[i]);
        const u = clamp((clock - 300 - i * 260) / 900);
        const drop = (1 - (1 - (1 - u) ** 3)) * 620;
        const gap = pulled >= 0 && i > pulled ? 26 : 0;
        const z = (i - 2) * 92 + drop + gap + Math.sin(clock / 1700 + i * 0.7) * 5;
        l.style.transform = `translate(-50%, -50%) translate3d(0, 0, ${mix(z, 170, o)}px) rotateZ(${-tz * o}deg) rotateX(${-tx * o}deg) translateZ(${430 * o}px) scale(${mix(1, 1.04, o)})`;
        l.style.opacity = String(clamp(u * 3));
      });
    };
    const pull = (i) => {
      pulled = i;
      tabs.forEach((t) => t.setAttribute("aria-pressed", String(+t.dataset.pull === i)));
      const s = SHEETS[i];
      if (s && !s.html) play(layers[i], s.key);
      if (s?.html) { stage.classList.remove("is-drawn"); later(120, () => stage.classList.add("is-drawn")); }
      if (still()) for (let n = 0; n < 40; n++) place(1e6, { x: 0, y: 0 }, 0.1);
    };
    let held = false;
    tabs.forEach((t) => {
      const i = +t.dataset.pull;
      on(t, "click", () => { held = true; pull(pulled === i && !still() && t.dataset.hot !== "1" ? -1 : i); t.dataset.hot = "0"; });
      on(t, "pointerenter", (e) => { if (e.pointerType === "mouse") { held = true; t.dataset.hot = "1"; pull(i); } });
      on(t, "pointerleave", () => { held = false; });
    });
    if (still()) { stage.classList.add("is-drawn"); place(1e6, { x: 0, y: 0 }, 1); return; }
    later(1100, () => stage.classList.add("is-drawn"));
    let turn = 4;
    later(3200, () => { pull(turn); every(3100, () => { if (held) return; if (pulled >= 0) { turn = (turn + 4) % 5; } pull(turn); }); });
    pointer(stage, (at, clock, dt) => place(clock, at, dt));
  },
};
