import { $, $$, clamp, every, ico, later, mix, narrow, on, pointer, smooth, still } from "./kit.js";
import { card, NAMES, play } from "./beats.js";

const BACKS = {
  votes: ["yellow", "Decide where, together", "Everyone puts up an idea. The group votes one to the top."],
  dates: ["blue", "Dates that work for everyone", "Everyone shades their free days once. The weeks that work show up."],
  ticket: ["sheet", "The whole trip on one map", "Where you sleep each night, drawn on the map as you go."],
  money: ["green", "Split the bill, not the group", "Log what you paid. Everyone gets one number."],
  pack: ["red", "No more packing anxiety", "Claim the shared things. Nothing gets left."],
};
const SEATS = { votes: [-672, 58, -5], dates: [-398, -34, -3], ticket: [0, 6, 0], money: [398, -34, 3], pack: [672, 58, 5] };
const FLY = 1150;

export const dealHero = {
  html: () => `<div class="hero-stage deal-stage" data-stage role="group" aria-label="One trip to Sicily, dealt as five cards. Press a card to turn it over."><div class="deal-space" data-space>
    ${NAMES.map((n) => `<button type="button" class="deal-card deal-${n}" data-deal="${n}" aria-pressed="false" aria-label="${BACKS[n][1]}. Turn the card over."><span class="deal-turn"><span class="deal-front">${card(n)}</span><span class="deal-back deal-back-${BACKS[n][0]}"><svg viewBox="0 0 28 22" aria-hidden="true"><path d="M3.4 16.5 7 12.9 10.6 16.5M10.4 10 14 6.4 17.6 10M17.4 16.5 21 12.9 24.6 16.5"/></svg><b>${BACKS[n][1]}</b><span>${BACKS[n][2]}</span></span></span></button>`).join("")}
  </div></div>`,
  wire(app) {
    const stage = $("[data-stage]", app);
    const [space, cards] = [$("[data-space]", stage), $$("[data-deal]", stage)];
    const lift = cards.map(() => 0);
    let [lead, clock0] = [2, null];
    const seat = (i, small) => {
      const [x, y, r] = SEATS[NAMES[i]];
      if (!small) return { x, y, r, z: Math.abs(x) * 0.16, ry: -x * 0.026 };
      const d = ((i - lead + 7) % 5) - 2;
      return { x: d * 96, y: Math.abs(d) * 20 - 10, r: d * 3, z: -Math.abs(d) * 190, ry: d * -24 };
    };
    const now = cards.map(() => null);
    const place = (clock, at, dt) => {
      const small = narrow();
      const w = stage.clientWidth;
      const scale = small ? Math.min(1, w / 470) : Math.min(1, w / 1810);
      space.style.transform = `scale(${scale}) rotateX(${-at.y * 9}deg) rotateY(${at.x * 13}deg)`;
      cards.forEach((c, i) => {
        const s = seat(i, small);
        const k = now[i] ? clamp(dt * 6) : 1;
        now[i] = now[i] ? Object.fromEntries(Object.entries(s).map(([key, v]) => [key, mix(now[i][key], v, k)])) : s;
        const p = now[i];
        lift[i] = mix(lift[i], i === lead && !small ? 1 : 0, clamp(dt * 4));
        const u = clamp((clock - 500 - i * 230) / FLY);
        const e = smooth(u);
        const arc = Math.sin(Math.PI * u);
        const idle = Math.sin(clock / 1500 + i * 1.3) * 7 * e;
        const spin = (1 - e) * 540;
        c.style.transform = `translate(-50%, -50%) translate3d(${p.x * e}px, ${mix(20 - i * 3, p.y, e) - arc * 150 + idle - lift[i] * 26}px, ${mix(-520 + i * 14, p.z, e) + arc * 560 + lift[i] * 95}px) rotateZ(${mix(-8, p.r * (1 - lift[i]), e)}deg) rotateY(${p.ry * (1 - lift[i] * 0.8) * e + spin}deg)`;
        c.style.zIndex = String(small ? 10 - Math.abs(((i - lead + 7) % 5) - 2) : 1);
      });
    };
    cards.forEach((c, i) => on(c, "click", () => {
      if (narrow() && i !== lead) { lead = i; return; }
      const over = c.classList.toggle("is-over");
      c.setAttribute("aria-pressed", String(over));
    }));
    if (still()) { place(1e6, { x: 0, y: 0 }, 1); return; }
    let held = false;
    cards.forEach((c, i) => {
      on(c, "pointerenter", (e) => { if (e.pointerType === "mouse") { held = true; lead = i; play(c, NAMES[i]); } });
      on(c, "pointerleave", () => { held = false; });
    });
    cards.forEach((c, i) => later(500 + i * 230 + FLY * 0.8, () => play(c, NAMES[i])));
    later(3800, () => every(3400, () => { if (held) return; lead = (lead + 1) % 5; play(cards[lead], NAMES[lead]); }));
    pointer(stage, (at, clock, dt) => { clock0 ??= clock; place(clock - clock0, at, dt); });
  },
};
