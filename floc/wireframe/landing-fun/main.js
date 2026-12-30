import { variants } from "/_house/switcher.js";
import { fresh, risers, wireChrome } from "./kit.js";
import { wirePrice } from "./screens.js";
import { chat } from "./a-chat.js";
import { flight } from "./b-flight.js";
import { islands } from "./e-world.js";
import { suitcases } from "./f-case.js";

const PAGES = { A: chat, B: flight, E: islands, F: suitcases };
const app = document.getElementById("app");

variants([
  { key: "A", name: "Out of the group chat" },
  { key: "B", name: "Follow the plane" },
  { key: "E", name: "Little islands" },
  { key: "F", name: "One suitcase" },
], (key) => {
  fresh();
  const page = PAGES[key];
  app.className = `v-${key.toLowerCase()}`;
  app.innerHTML = page.html();
  window.scrollTo({ top: 0, behavior: "instant" });
  wireChrome();
  wirePrice(app);
  page.wire(app);
  risers(app);
});
