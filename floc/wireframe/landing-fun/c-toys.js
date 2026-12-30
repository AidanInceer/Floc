import { PEOPLE, YOU, who } from "./data.js";
import { SICILY } from "./maps.js";
import { $, $$, every, face, ico, later, on, routePath, still } from "./kit.js";
import { HEAT, monthHead } from "./screens.js";

const slideFrom = (els, change) => {
  const was = new Map(els.map((e) => [e, e.getBoundingClientRect().top]));
  change();
  if (!still()) els.forEach((e) => { const d = was.get(e) - e.getBoundingClientRect().top; if (d) e.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(0.2,0.85,0.3,1)" }); });
};

const IDEAS = [["Sicily", "food, beaches, one flight", ["Priya", "Sam", "Jo"]], ["Sardinia", "for the quieter sea", ["Kit", "Maya"]], ["Puglia", "cheap in September", ["Alex", "Jo"]], ["Lisbon", "and the coast", ["Alex"]]];
export const where = {
  html: `<ul class="c-ideas">${IDEAS.map(([n, why, by], i) => `<li data-idea="${i}"><button type="button" class="c-up" aria-pressed="false" aria-label="Vote for ${n}">${ico("up", 14)}<b class="nums">${by.length}</b></button><span><b>${n}</b><small>${why}</small></span><span class="faces">${by.map((p) => face(who(p), 22)).join("")}</span></li>`).join("")}</ul>`,
  wire(box) {
    const list = $(".c-ideas", box);
    const mine = new Set();
    on(list, "click", (e) => {
      const b = e.target.closest(".c-up");
      if (!b) return;
      const i = +b.closest("li").dataset.idea;
      if (mine.has(i)) mine.delete(i); else mine.add(i);
      const count = (k) => IDEAS[k][2].length + (mine.has(k) ? 1 : 0);
      const rows = $$("li", list);
      rows.forEach((r) => { const k = +r.dataset.idea; $("b", r).textContent = count(k); $(".c-up", r).setAttribute("aria-pressed", String(mine.has(k))); $(".faces", r).innerHTML = [...IDEAS[k][2].map(who), ...(mine.has(k) ? [YOU] : [])].map((p) => face(p, 22)).join(""); });
      slideFrom(rows, () => rows.sort((a, z) => count(+z.dataset.idea) - count(+a.dataset.idea)).forEach((r) => list.append(r)));
      b.focus({ preventScroll: true });
    });
  },
};

export const when = {
  html: `<div class="month c-paint" data-paint>${monthHead}${HEAT.map((_, i) => `<button type="button" data-d="${i}" aria-pressed="false">${i + 1}</button>`).join("")}</div><p class="c-say" data-paint-say aria-live="polite">Your free days: none yet</p>`,
  wire(box) {
    const days = $$("[data-d]", box);
    let brush = null;
    const show = () => {
      const all = days.filter((d) => d.getAttribute("aria-pressed") === "true");
      days.forEach((d) => d.classList.toggle("all", d.getAttribute("aria-pressed") === "true" && HEAT[+d.dataset.d] === 6));
      const good = all.filter((d) => d.classList.contains("all")).length;
      $("[data-paint-say]", box).textContent = all.length ? `${all.length} free, ${good} that work for everyone` : "Your free days: none yet";
    };
    const set = (d, v) => { d.setAttribute("aria-pressed", String(v)); show(); };
    on(box, "pointerdown", (e) => { const d = e.target.closest("[data-d]"); if (!d) return; brush = d.getAttribute("aria-pressed") !== "true"; set(d, brush); });
    on(box, "pointermove", (e) => { if (brush === null) return; const d = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-d]"); if (d && box.contains(d)) set(d, brush); });
    on(window, "pointerup", () => { brush = null; });
    on(window, "pointercancel", () => { brush = null; });
    on(box, "click", (e) => { const d = e.target.closest("[data-d]"); if (d && e.detail === 0) set(d, d.getAttribute("aria-pressed") !== "true"); });
  },
};

export const plan = {
  html: `<div class="c-route"><svg class="map t-green" viewBox="20 10 360 270" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Your route round Sicily"><path class="map-near" d="${SICILY.near}"/><path class="map-home" d="${SICILY.home}"/><path class="c-route-line" data-line/><g data-dots></g></svg>
    <ol data-order>${SICILY.stops.map((s, i) => `<li data-stop="${i}" tabindex="0" aria-label="${s.name}. Arrow keys move it.">${ico("grip")}<b>${s.name}</b><span class="nums">${s.nights} ${s.nights > 1 ? "nights" : "night"}</span></li>`).join("")}</ol></div>`,
  wire(box) {
    const list = $("[data-order]", box);
    const draw = () => {
      const stops = $$("li", list).map((l) => SICILY.stops[+l.dataset.stop]);
      $("[data-line]", box).setAttribute("d", routePath(stops));
      $("[data-dots]", box).innerHTML = stops.map((s, i) => `<g class="map-pin on" transform="translate(${s.x} ${s.y})"><circle r="11"/><text y="4">${i + 1}</text></g>`).join("");
    };
    let held = null;
    on(list, "pointerdown", (e) => { held = e.target.closest("li"); if (held) { held.classList.add("held"); held.setPointerCapture(e.pointerId); } });
    on(list, "pointermove", (e) => {
      if (!held) return;
      const over = $$("li", list).find((l) => { const r = l.getBoundingClientRect(); return l !== held && e.clientY > r.top + 8 && e.clientY < r.bottom - 8; });
      if (!over) return;
      const down = held.compareDocumentPosition(over) & Node.DOCUMENT_POSITION_FOLLOWING;
      slideFrom($$("li", list), () => over[down ? "after" : "before"](held));
      draw();
    });
    const drop = () => { held?.classList.remove("held"); held = null; };
    on(window, "pointerup", drop);
    on(window, "pointercancel", drop);
    on(list, "keydown", (e) => {
      const l = e.target.closest("li");
      const to = e.key === "ArrowUp" ? l?.previousElementSibling : e.key === "ArrowDown" ? l?.nextElementSibling : null;
      if (!to) return;
      e.preventDefault();
      slideFrom($$("li", list), () => to[e.key === "ArrowUp" ? "before" : "after"](l));
      l.focus();
      draw();
    });
    draw();
  },
};

const RING = PEOPLE.map((p, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return { p, x: 150 + Math.cos(a) * 108, y: 132 + Math.sin(a) * 104 }; });
const pairs = RING.flatMap((_, i) => RING.slice(i + 1).map((__, k) => [i, i + 1 + k]));
export const money = {
  html: `<div class="c-web" data-web><svg viewBox="0 0 300 264" aria-hidden="true">${pairs.map(([a, b], i) => `<path class="${a === 0 ? "keep" : "debt"}" style="--i:${i % 7}" d="M${RING[a].x} ${RING[a].y}Q${150 + ((i * 37) % 60) - 30} ${132 + ((i * 53) % 60) - 30} ${RING[b].x} ${RING[b].y}"/>`).join("")}</svg>${RING.map((r) => `<span style="left:${(r.x / 300) * 100}%;top:${(r.y / 264) * 100}%">${face(r.p, 40)}</span>`).join("")}<p data-web-say><b class="nums">15</b>who-owes-whos</p></div><button type="button" class="b" data-untangle>Untangle it</button>`,
  wire(box) {
    const web = $("[data-web]", box);
    const btn = $("[data-untangle]", box);
    const say = $("[data-web-say]", box);
    let step = 0;
    const STEPS = [["15", "who-owes-whos", "Untangle it"], ["5", "payments to Priya", "Mark as paid"], ["£0", "everyone’s square", "Tangle it up"]];
    on(btn, "click", () => { step = (step + 1) % 3; web.dataset.step = step; say.innerHTML = `<b class="nums">${STEPS[step][0]}</b>${STEPS[step][1]}`; btn.textContent = STEPS[step][2]; });
  },
};

const GEAR = [["Speaker", "Sam"], ["Adapters", "Jo"], ["First aid kit", "Maya"], ["Snorkels", "Kit"], ["Sun cream", "You"], ["Cards", "Alex"]];
export const packing = {
  html: `<div class="c-pack"><ul>${GEAR.map(([g, w], i) => `<li><button type="button" data-gear="${i}">${g}${face(who(w), 20)}</button></li>`).join("")}</ul>
    <div class="c-case" data-case><i class="lid"></i><i class="base"><b class="nums" data-case-n>0 of 6</b></i></div></div>`,
  wire(box) {
    const bag = $("[data-case]", box);
    let count = 0;
    on(box, "click", (e) => {
      const b = e.target.closest("[data-gear]");
      if (!b || b.disabled) return;
      const [a, z] = [b.getBoundingClientRect(), bag.getBoundingClientRect()];
      const dx = z.left + z.width / 2 - a.left - a.width / 2;
      const dy = z.top + z.height * 0.55 - a.top - a.height / 2;
      b.disabled = true;
      count++;
      const land = () => { b.classList.add("gone"); $("[data-case-n]", box).textContent = `${count} of 6`; bag.classList.remove("gulp"); void bag.offsetWidth; bag.classList.add("gulp"); bag.classList.toggle("shut", count === 6); if (count === 6) later(2600, () => { count = 0; bag.classList.remove("shut"); $("[data-case-n]", box).textContent = "0 of 6"; $$("[data-gear]", box).forEach((g) => { g.disabled = false; g.classList.remove("gone"); }); }); };
      if (still()) return land();
      b.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${Math.min(0, dy) - 80}px) rotate(-14deg)`, offset: 0.45 }, { transform: `translate(${dx}px,${dy}px) scale(0.3) rotate(20deg)` }], { duration: 620, easing: "ease-in" }).onfinish = land;
    });
  },
};

const LINES = ["Book Ostaria del Duomo", "Nobody drives after wine", "Granita is a breakfast"];
export const notes = {
  html: `<div class="c-note"><p class="c-note-t">House rules</p><p>Last one up makes coffee</p><p class="c-live"><span data-live></span><i class="who-2">Jo</i></p><p class="c-live"><input id="c-mine" aria-label="Your line" maxlength="40" autocomplete="off"><i class="who-5">You</i></p></div>`,
  wire(box) {
    const live = $("[data-live]", box);
    if (still()) { live.textContent = LINES[0]; return; }
    let line = 0;
    let n = 0;
    let hold = 0;
    every(85, () => {
      if (hold > 0) { hold--; return; }
      n++;
      live.textContent = LINES[line].slice(0, n);
      if (n > LINES[line].length) { hold = 24; n = 0; line = (line + 1) % LINES.length; }
    });
  },
};

const DOCS = [["flight", "blue", "Flight to Palermo", "6 passes"], ["flight", "blue", "Flight home", "6 passes"], ["packing", "green", "Casa sul Mare", "Cefalù · 1 night"], ["packing", "green", "Flat, Palermo", "2 nights"], ["car", "blue", "Car hire", "Sam drives"], ["files", "yellow", "Greek theatre", "6 tickets"], ["eat", "yellow", "Ostaria del Duomo", "Table for 6"], ["notes", "red", "Travel insurance", "All 6 covered"]];
export const tickets = {
  html: `<label class="c-find">${ico("search", 15)}<span class="hide">Search the bookings</span><input id="c-find" autocomplete="off"></label><div class="c-tries">${["flight", "palermo", "6"].map((t) => `<button type="button" data-try="${t}">${t}</button>`).join("")}</div><ul class="c-docs">${DOCS.map(([i, t, n, m]) => `<li data-doc="${`${n} ${m}`.toLowerCase()}"><span class="tile t-${t}">${ico(i)}</span><b>${n}</b><small>${m}</small></li>`).join("")}</ul><p class="c-none" data-none hidden>Nothing by that name</p>`,
  wire(box) {
    const input = $("#c-find", box);
    const sift = () => { const q = input.value.trim().toLowerCase(); let hits = 0; $$("[data-doc]", box).forEach((d) => { const hit = d.dataset.doc.includes(q); hits += hit; d.classList.toggle("off", !hit); }); $("[data-none]", box).hidden = hits > 0; };
    on(input, "input", sift);
    on(box, "click", (e) => { const b = e.target.closest("[data-try]"); if (b) { input.value = b.dataset.try; sift(); } });
  },
};
export const TOYS = { where, when, plan, money, packing, notes, tickets };
