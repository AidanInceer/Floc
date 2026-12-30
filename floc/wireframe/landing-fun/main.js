import { variants } from "/_house/switcher.js";
import { $, fresh, pauseBead, wirePause } from "./kit.js";
import { head } from "./live.js";
import { typeHeadline } from "./headline.js";
import { closing, pocket, shoreDown, top, tourBand, wireBorrow, wireClosing, wirePocket, wireTour } from "./sections.js";
import { askDoors, askList, proBand, wireAskDoors, wireAskList, wirePro } from "./offer.js";
import { mapHero } from "./hero-map.js";
import { orbitHero } from "./hero-orbit.js";
import { dealHero } from "./hero-deal.js";
import { tilesHero } from "./hero-tiles.js";
import { layersHero } from "./hero-layers.js";

const PAGES = {
  A: { name: "Fold-out map", hero: mapHero, doors: false },
  B: { name: "Trip in orbit", hero: orbitHero, doors: true },
  C: { name: "Dealt cards", hero: dealHero, doors: false },
  D: { name: "Falling tiles", hero: tilesHero, doors: true },
  E: { name: "Trip in layers", hero: layersHero, doors: false },
};
const app = document.getElementById("app");

variants(Object.entries(PAGES).map(([key, { name }]) => ({ key, name })), (key) => {
  fresh();
  const { hero, doors } = PAGES[key];
  app.className = `v-${key.toLowerCase()}`;
  app.innerHTML = `${top(pauseBead())}<main id="top"><div class="hero-band bg-sheet${hero.side ? " is-side" : ""}"><div class="hero-copy">${head}</div>${hero.html()}</div>${shoreDown}${tourBand}${proBand()}${doors ? askDoors : askList}${pocket}</main>${closing}`;
  window.scrollTo({ top: 0, behavior: "instant" });
  wirePause();
  typeHeadline(app);
  hero.wire(app);
  wireTour(app);
  wireBorrow(app);
  wirePro(app);
  (doors ? wireAskDoors : wireAskList)(app);
  wirePocket(app);
  wireClosing(app);
  $("#top", app).dataset.ready = "";
});
