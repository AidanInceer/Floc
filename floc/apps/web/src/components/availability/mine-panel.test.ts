import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MinePanel } from "./dates-board-parts";

function html(choice: React.ReactNode) {
  const tiles = createElement("p", null, "How long tiles");
  return renderToStaticMarkup(createElement(MinePanel, { choice }, tiles));
}

describe("MinePanel (rule 8, ADR-068)", () => {
  it("shows How long beside the calendar offer on a first visit", () => {
    const out = html(createElement("p", null, "Calendar offer"));
    expect(out).toContain("How long tiles");
    expect(out).toContain("Calendar offer");
  });

  it("keeps the offer in the side panel on wide screens only", () => {
    const out = html(createElement("p", null, "Calendar offer"));
    expect(out).toMatch(/class="hidden lg:block"[^>]*><p>Calendar offer/);
  });

  it("shows How long alone when there is no offer", () => {
    const out = html(null);
    expect(out).toContain("How long tiles");
    expect(out).not.toContain("lg:block");
  });
});
