import { $, $$, clamp, every, inOut, later, mix, narrow, on, onScroll, pointer, routePath, still } from "./kit.js";
import { card, play } from "./beats.js";
import { SICILY } from "./maps.js";

const [W, H, N] = [1080, 540, 6];
const POPS = [
  { name: "votes", x: 130, y: 225 }, { name: "dates", x: 300, y: 425 }, { name: "ticket", x: 560, y: 235 },
  { name: "money", x: 830, y: 440 }, { name: "pack", x: 975, y: 235 },
];
const [VX, VY, VW, VH] = [-40, 20, 420, 210];
const line = routePath(SICILY.stops);
const waves = Array.from({ length: 5 }, (_, i) => `<path class="sea-line" d="M${-30 + i * 86} ${i % 2 ? 214 : 44}q7 -5 14 0t14 0"/>`).join("");
const art = `<path class="fold-land" d="${SICILY.home}"/>${waves}<path class="fold-case" d="${line}"/><path class="fold-route" pathLength="1" d="${line}"/>
  ${SICILY.stops.map((s, i) => `<g class="fold-stop" style="--i:${i}" transform="translate(${s.x} ${s.y})"><circle r="5.4"/><text y="2.4">${i + 1}</text><text class="fold-name" x="${i > 1 ? 9 : 0}" y="${i > 1 ? 3 : -9}" text-anchor="${i > 1 ? "start" : "middle"}">${s.name}</text></g>`).join("")}`;
const panel = (i) => i === N ? "" : `<div class="fold" data-fold="${i}"><svg viewBox="${VX + (i * VW) / N} ${VY} ${VW / N} ${VH}" aria-hidden="true">${art}</svg><i></i>${panel(i + 1)}</div>`;

export const mapHero = {
  html: () => `<div class="hero-stage map-stage" data-stage role="img" aria-label="A paper map of Sicily unfolds, the route draws itself, and the vote, the dates, the trip, the money and the packing stand up on it">
    <div class="map-fit"><div class="map-ground" data-ground><div class="map-paper" data-paper>${panel(0)}</div>
      ${POPS.map((p) => `<div class="pop pop-${p.name}" data-pop="${p.name}" style="left:${p.x}px;top:${p.y}px"><i class="pop-shadow"></i><div class="pop-card">${card(p.name)}</div></div>`).join("")}
    </div></div></div>`,
  wire(app) {
    const stage = $("[data-stage]", app);
    const [ground, paper] = [$("[data-ground]", stage), $("[data-paper]", stage)];
    const [folds, pops] = [$$("[data-fold]", stage), $$("[data-pop]", stage)];
    const [state, small] = [{ open: 0, up: 0 }, narrow()];
    const draw = (at = { x: 0, y: 0 }) => {
      const open = inOut(state.open) * (1 - state.up * 0.55);
      const a = mix(82, 15, open);
      folds.forEach((f, i) => {
        f.style.transform = `rotateY(${i ? (i % 2 ? 2 : -2) * a : -a}deg)`;
        f.children[1].style.opacity = String((i % 2 ? 0 : 0.07) * (0.6 + (1 - open)));
      });
      paper.style.transform = `translateX(${(W - W * Math.cos((a * Math.PI) / 180)) / 2}px)`;
      ground.style.transform = `translate(-50%, -50%) rotateX(${mix(18, small ? 46 : 54, open) - at.y * 8}deg) rotateZ(${mix(0, -5, open) + at.x * 9}deg)`;
    };
    if (still()) {
      state.open = 1;
      stage.classList.add("is-open", "is-drawn");
      pops.forEach((p) => p.classList.add("is-up"));
      draw();
      return;
    }
    let t0 = null;
    pointer(stage, (at, clock) => {
      t0 ??= clock;
      state.open = clamp((clock - t0 - 250) / 2100);
      draw(at);
    });
    onScroll(() => { state.up = clamp((scrollY - innerHeight * 0.35) / (innerHeight * 0.75)); });
    later(1900, () => stage.classList.add("is-drawn"));
    pops.forEach((p, i) => later(2200 + i * 420, () => { p.classList.add("is-up"); play(p, p.dataset.pop); }));
    let turn = 0;
    later(9000, () => every(3600, () => { const p = pops[turn++ % pops.length]; p.classList.remove("is-hop"); void p.offsetWidth; p.classList.add("is-hop"); play(p, p.dataset.pop); }));
    pops.forEach((p) => on(p, "pointerenter", () => play(p, p.dataset.pop)));
  },
};
