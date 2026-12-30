const PATHS = {
  dates: '<rect x="1.8" y="2.8" width="10.4" height="9.4" rx="1.6"/><path d="M1.8 5.4h10.4M4.4 1.6v2.4M9.6 1.6v2.4"/>',
  money: '<circle cx="7" cy="7" r="5.2"/><path d="M8.6 5.2c-.4-.6-1-.9-1.7-.9-1 0-1.7.5-1.7 1.3 0 1.9 3.6.9 3.6 2.9 0 .8-.8 1.4-1.9 1.4-.8 0-1.5-.3-1.9-1M7 3.4v7.2"/>',
  check: '<path d="M2.6 7.4 5.6 10.4 11.4 4"/>',
  app: '<rect x="3.4" y="1.6" width="7.2" height="10.8" rx="1.6"/><path d="M5.8 10.6h2.4"/>',
  packing: '<rect x="1.8" y="4.4" width="10.4" height="7.8" rx="1.4"/><path d="M5 4.4V3.2a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.2M7 6.8v3"/>',
  notes: '<path d="M3.2 1.8h5l2.6 2.6v7.8H3.2Z"/><path d="M8 1.8v2.8h2.8M5 7.4h4M5 9.4h2.6"/>',
  files: '<path d="M1.8 4.2v6.4a1.2 1.2 0 0 0 1.2 1.2h8a1.2 1.2 0 0 0 1.2-1.2V5.4a1.2 1.2 0 0 0-1.2-1.2H6.9L5.7 2.6H3a1.2 1.2 0 0 0-1.2 1.2Z"/>',
  flight: '<path d="M11.03 2.97C11.42 3.36 11.35 3.99 10.85 4.49L8.66 6.68L9.93 11.49L9.09 12.34L6.96 8.38L5.27 10.08L5.48 11.7L4.84 12.34L3.68 10.32L1.66 9.16L2.3 8.52L3.92 8.73L5.62 7.04L1.66 4.91L2.51 4.07L7.32 5.34L9.51 3.15C10.01 2.65 10.64 2.58 11.03 2.97Z"/>',
  pin: '<path d="M7 12.4S2.8 8.6 2.8 5.8a4.2 4.2 0 0 1 8.4 0c0 2.8-4.2 6.6-4.2 6.6Z"/><circle cx="7" cy="5.7" r="1.4"/>',
  arrow: '<path d="M2.4 7h9.2M8 3.4 11.6 7 8 10.6"/>',
  back: '<path d="M11.6 7H2.4M6 3.4 2.4 7 6 10.6"/>',
  replay: '<path d="M2.6 7a4.4 4.4 0 1 0 1.3-3.1M2.4 1.8v2.6H5"/>',
  plus: '<path d="M7 2.6v8.8M2.6 7h8.8"/>',
  link: '<path d="M6 8a2.6 2.6 0 0 0 3.7 0l2-2a2.6 2.6 0 0 0-3.7-3.7l-.9.9"/><path d="M8 6a2.6 2.6 0 0 0-3.7 0l-2 2A2.6 2.6 0 0 0 6 11.7l.9-.9"/>',
  train: '<rect x="3" y="1.8" width="8" height="8.4" rx="1.8"/><path d="M3 6.4h8M5 12.2l1-2M9 12.2l-1-2"/>',
  car: '<path d="M2 8.8V7.2l1.4-.8L4.6 4h4.8l1.2 2.4 1.4.8v1.6Z"/><circle cx="4.4" cy="9.4" r="1.1"/><circle cx="9.6" cy="9.4" r="1.1"/>',
  sun: '<circle cx="7" cy="7" r="2.6"/><path d="M7 1.4v1.4M7 11.2v1.4M1.4 7h1.4M11.2 7h1.4M3 3l1 1M10 10l1 1M11 3l-1 1M4 10l-1 1"/>',
  mail: '<rect x="1.8" y="3" width="10.4" height="8" rx="1.4"/><path d="M2.2 3.6 7 7.6l4.8-4"/>',
  offline: '<path d="M5 5.2a3.4 3.4 0 0 1 5.6 1.5 2.3 2.3 0 0 1-.2 4.5M3.3 7.4a2 2 0 0 0 .9 3.8h4.2M2 2l10 10"/>',
  live: '<circle cx="7" cy="7" r="1.6"/><path d="M4.2 4.2a4 4 0 0 0 0 5.6M9.8 4.2a4 4 0 0 1 0 5.6M2.6 2.6a6.2 6.2 0 0 0 0 8.8M11.4 2.6a6.2 6.2 0 0 1 0 8.8"/>',
  local: '<circle cx="7" cy="7" r="5.2"/><path d="M9.2 4.8 8 8 4.8 9.2 6 6Z"/>',
  eat: '<path d="M3.6 1.8v4.4a1.4 1.4 0 0 0 2.8 0V1.8M5 6.6v5.6M10.2 12.2V1.8c-1.4.6-2.2 2.2-2.2 4.2 0 1.2.6 1.8 2.2 1.8"/>',
  people: '<circle cx="5.2" cy="5" r="2"/><path d="M1.8 11.4c0-1.9 1.5-3 3.4-3s3.4 1.1 3.4 3M9.4 3.3a2 2 0 0 1 0 3.9M9.8 8.6c1.5.2 2.6 1.2 2.6 2.8"/>',
  camera: '<path d="M1.8 4.4h2.4l1-1.6h3.6l1 1.6h2.4v7H1.8Z"/><circle cx="7" cy="7.7" r="2"/>',
  pause: '<path d="M4.8 3v8M9.2 3v8"/>',
  play: '<path d="M4.4 2.8v8.4L11 7Z"/>',
  up: '<path d="M7 11.4V2.8M3.4 6.2 7 2.6l3.6 3.6"/>',
  search: '<circle cx="6.2" cy="6.2" r="3.8"/><path d="m9 9 3 3"/>',
  grip: '<path d="M3 5h8M3 9h8"/>',
};
export const ico = (name, size = 13) => `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 14 14" aria-hidden="true">${PATHS[name]}</svg>`;
export const PLANE_D = "M23 12c0-1-1-1.4-2-1.4h-6L9.5 3h-2l3 7.6H5L3.2 8H1.6l1 4-1 4h1.6L5 13.4h5.5l-3 7.6h2l5.5-7.6h6c1 0 2-.4 2-1.4Z";
export const plane = (cls = "") => `<svg class="plane ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PLANE_D}"/></svg>`;
const initials = (n) => { const w = n.split(" "); return w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2); };
export const face = (p, size = 24) => `<span class="face who-${p.tone}" style="--f:${size}px" title="${p.name}">${initials(p.name)}</span>`;
export const faces = (list, size = 24) => `<span class="faces">${list.map((p) => face(p, size)).join("")}</span>`;
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => 1 - (1 - t) ** 3;
export const narrow = () => matchMedia("(max-width: 760px)").matches;

const calm = matchMedia("(prefers-reduced-motion: reduce)");
export const still = () => calm.matches;
const root = document.documentElement;
export const paused = () => "paused" in root.dataset;

let bag = new AbortController();
export function fresh() {
  bag.abort();
  bag = new AbortController();
  delete root.dataset.paused;
  root.toggleAttribute("data-still", still());
}
const cleanup = (fn) => bag.signal.addEventListener("abort", fn);
export const on = (el, type, fn, options = {}) => el.addEventListener(type, fn, { ...options, signal: bag.signal });

export function later(ms, fn) {
  let left = ms;
  let last = performance.now();
  const id = setInterval(() => {
    const now = performance.now();
    if (!paused()) left -= now - last;
    last = now;
    if (left <= 0) { clearInterval(id); fn(); }
  }, 30);
  cleanup(() => clearInterval(id));
  return () => clearInterval(id);
}
export function every(ms, fn) {
  let stop = () => {};
  let ended = false;
  const go = () => { stop = later(ms, () => { if (!ended) { fn(); go(); } }); };
  go();
  return () => { ended = true; stop(); };
}
export function loop(el, fn) {
  let seenNow = false;
  let id = 0;
  let last = 0;
  let clock = 0;
  const tick = (now) => {
    const dt = Math.min(48, now - last);
    last = now;
    if (!paused()) { clock += dt; fn(clock, dt / 1000); }
    id = seenNow ? requestAnimationFrame(tick) : 0;
  };
  const eye = new IntersectionObserver(([e]) => {
    seenNow = e.isIntersecting;
    if (seenNow && !id) { last = performance.now(); id = requestAnimationFrame(tick); }
  }, { rootMargin: "80px" });
  eye.observe(el);
  cleanup(() => { eye.disconnect(); cancelAnimationFrame(id); seenNow = false; });
}
export function once(els, fn, threshold = 0.3) {
  const eye = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    eye.unobserve(e.target);
    fn(e.target);
  }), { threshold });
  els.forEach((el) => eye.observe(el));
  cleanup(() => eye.disconnect());
}
export function onScroll(fn) {
  let due = false;
  const run = () => { due = false; fn(); };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(run); } };
  on(window, "scroll", ask, { passive: true });
  on(window, "resize", ask);
  run();
}
export function risers(scope = document) {
  once($$("[data-in]", scope), (el) => el.classList.add("in"), 0.22);
}

export const cta = (label = "Start a trip — free", cls = "") => `<a class="b b-main ${cls}" href="#start" data-start>${label}</a>`;
export const ghost = (label = "See example trips", href = "#borrow") => `<a class="b" href="${href}">${label}</a>`;

export const wordmark = '<span class="mark"><svg viewBox="0 0 28 22" aria-hidden="true"><path d="M3.4 16.5 7 12.9 10.6 16.5M10.4 10 14 6.4 17.6 10M17.4 16.5 21 12.9 24.6 16.5"/></svg><span>floc<i>.</i></span></span>';
export const header = () => `
  <header class="top"><div class="beads">
    <a class="bead" href="#top" aria-label="Floc home">${wordmark}</a>
    <nav class="bead" aria-label="Browse"><a class="bead-link" href="#borrow">${ico("local")}<span>Explore</span></a></nav>
    <div class="bead"><a class="b b-bare" href="#start">Sign in</a><a class="b b-main" href="#start">Sign up</a></div>
    <button class="bead bead-pause" type="button" data-pause aria-pressed="false" aria-label="Pause animations" title="Pause animations">${ico("pause")}</button>
  </div></header>`;
export const footer = () => `
  <footer class="foot"><a href="#top" aria-label="Floc home">${wordmark}</a>
    <nav aria-label="Legal">${["Privacy policy", "Cookie policy", "Terms of use", "Legal notice", "Contact", "Sitemap"].map((l) => `<a href="#top">${l}</a>`).join("")}</nav>
    <span class="uk"><svg viewBox="0 0 16 8" aria-hidden="true"><path class="uk-a" d="M0 0h16v8H0z"/><path class="uk-b" d="m0 0 16 8M16 0 0 8M8 0v8M0 4h16"/><path class="uk-c" d="M8 0v8M0 4h16"/></svg>UK</span>
  </footer>`;
export function wireChrome() {
  const b = $("[data-pause]");
  b.hidden = still();
  on(b, "click", () => {
    const next = !paused();
    if (next) root.dataset.paused = ""; else delete root.dataset.paused;
    b.setAttribute("aria-pressed", String(next));
    b.innerHTML = ico(next ? "play" : "pause");
    b.setAttribute("aria-label", next ? "Play animations" : "Pause animations");
    b.title = b.getAttribute("aria-label");
  });
}

export function routePath(stops, bend = 0.16) {
  return stops.map((s, i) => {
    if (!i) return `M${s.x} ${s.y}`;
    const p = stops[i - 1];
    const cx = (p.x + s.x) / 2 - (s.y - p.y) * bend;
    const cy = (p.y + s.y) / 2 + (s.x - p.x) * bend;
    return `Q${cx} ${cy} ${s.x} ${s.y}`;
  }).join("");
}
const spread = (stops) => stops.filter((s, i) => stops.findIndex((o) => Math.hypot(o.x - s.x, o.y - s.y) < 17) === i);
export const routeMap = (map, { tone = "blue", label = "", crop = "0 0 400 300" } = {}) => `
  <svg class="map t-${tone}" viewBox="${crop}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">
    <path class="map-near" d="${map.near}"/><path class="map-home" d="${map.home}"/>
    <path class="map-line-bg" d="${routePath(map.stops)}"/><path class="map-line" pathLength="1" d="${routePath(map.stops)}"/>
    ${spread(map.stops).map((s) => `<g class="map-pin" style="--i:${map.stops.indexOf(s)}" transform="translate(${s.x} ${s.y})"><g><circle r="9"/><text y="3.6">${map.stops.indexOf(s) + 1}</text></g></g>`).join("")}
  </svg>`;

export function confetti(host, x, y, count = 46) {
  if (still()) return;
  const layer = document.createElement("div");
  layer.className = "confetti";
  host.append(layer);
  const tones = ["blue", "yellow", "green", "red"];
  const bits = Array.from({ length: count }, (_, i) => {
    const el = document.createElement("i");
    el.className = `t-${tones[i % 4]}`;
    layer.append(el);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
    const v = 320 + Math.random() * 420;
    return { el, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 360, vr: (Math.random() - 0.5) * 700 };
  });
  let last = performance.now();
  let life = 0;
  const tick = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    if (!paused()) life += dt;
    if (!paused()) for (const b of bits) {
      b.vy += 900 * dt;
      b.vx *= 0.985;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.r += b.vr * dt;
      b.el.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.r}deg) scaleY(${Math.cos(b.r / 40)})`;
    }
    layer.style.opacity = String(clamp((2.4 - life) / 0.6));
    if (life < 2.4 && layer.isConnected) requestAnimationFrame(tick); else layer.remove();
  };
  requestAnimationFrame(tick);
}
