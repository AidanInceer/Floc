import { $, $$, clamp, ease, narrow, on, pointer, still } from "./kit.js";
import { card, NAMES, play } from "./beats.js";
import { globe } from "./globe.js";

const TURN = 34000;
const TAU = Math.PI * 2;

export const orbitHero = {
  html: () => `<div class="hero-stage orbit-stage" data-stage role="group" aria-label="A globe with one trip in orbit around it: the vote, the dates, the route, the money and the packing">
    <svg class="orbit-line orbit-back" aria-hidden="true"><ellipse pathLength="180"/></svg>
    <div class="orbit-globe"><canvas role="img" aria-label="A globe. Drag to turn it."></canvas></div>
    <svg class="orbit-line orbit-front" aria-hidden="true"><ellipse pathLength="180"/></svg>
    ${NAMES.map((n) => `<div class="orbit-card orbit-${n}" data-orbit="${n}">${card(n)}</div>`).join("")}</div>`,
  wire(app) {
    const stage = $("[data-stage]", app);
    const cards = $$("[data-orbit]", stage);
    const lines = $$(".orbit-line ellipse", stage);
    globe($("canvas", stage), { onPick: () => {} });
    let [angle, pace, held, front] = [0, 1, false, -1];
    const place = (at, grow) => {
      const [w, h, small] = [stage.clientWidth, stage.clientHeight, narrow()];
      const rx = (small ? w * 0.31 : Math.min(w * 0.385, 640)) * grow;
      const ry = (small ? 150 : 96 + at.y * 60) * grow;
      const [cx, cy] = [w / 2, h * (small ? 0.47 : 0.5)];
      lines.forEach((l) => { l.setAttribute("cx", cx); l.setAttribute("cy", cy); l.setAttribute("rx", rx); l.setAttribute("ry", Math.abs(ry)); });
      let near = 0;
      cards.forEach((c, i) => {
        const a = angle + (i / cards.length) * TAU;
        const z = Math.sin(a);
        const scale = (small ? 0.52 : 0.92) + z * (small ? 0.16 : 0.24);
        c.style.transform = `translate(-50%, -50%) translate(${cx + Math.cos(a) * rx}px, ${cy + z * ry}px) perspective(900px) rotateY(${Math.cos(a) * -34 + at.x * 16}deg) scale(${scale})`;
        const clearOfGlobe = Math.abs(Math.cos(a)) * rx > (small ? 200 : 350);
        c.style.zIndex = String(z > 0 || clearOfGlobe ? 20 + Math.round(z * 8) : 1);
        if (z > Math.sin(angle + (near / cards.length) * TAU)) near = i;
      });
      return near;
    };
    if (still()) { angle = Math.PI / 2 - (2 / 5) * TAU; place({ x: 0, y: 0 }, 1); return; }
    angle = Math.PI / 2 - (2 / 5) * TAU - 1.1;
    cards.forEach((c) => {
      on(c, "pointerenter", () => { held = true; play(c, c.dataset.orbit); });
      on(c, "pointerleave", () => { held = false; });
    });
    pointer(stage, (at, clock, dt) => {
      pace += ((held ? 0 : 1) - pace) * clamp(dt * 5);
      angle += (dt * 1000 * TAU * pace) / TURN;
      const near = place(at, ease(clamp(clock / 1500)));
      if (near !== front) { front = near; play(cards[near], cards[near].dataset.orbit); }
    });
  },
};
