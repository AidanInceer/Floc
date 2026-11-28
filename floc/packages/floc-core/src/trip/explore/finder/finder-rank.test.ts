import { describe, expect, it } from "vitest";

import { PRESET_TRIPS, type PresetTrip } from "../preset-trips";
import { EMPTY_FINDER, type Finder } from "./finder";
import { finderSorts, firstSort, rankTrips, sortFor, sortLabel, steadyRows } from "./finder-rank";

const listing = (id: string, over: Partial<PresetTrip>): PresetTrip => ({
  ...PRESET_TRIPS[0],
  id,
  title: id,
  legs: [{ kind: "base", place: id, nights: 10, lat: 0, lng: 0 }],
  nights: 10,
  currency: "GBP",
  effort: "Easy",
  ...over,
});
const FOOD = listing("food", { interests: ["Food", "Cities"], landscape: ["Coast"], priceFromMinor: 200000 });
const WALK = listing("walk", { interests: ["Hiking"], landscape: ["Mountains"], priceFromMinor: 150000, nights: 12 });
const BOTH = listing("both", { interests: ["Food", "Hiking"], landscape: ["Mountains"], priceFromMinor: 300000 });
const ALL = [FOOD, WALK, BOTH];
const ids = (rows: { trip: PresetTrip }[]) => rows.map((r) => r.trip.id);
const find = (over: Partial<Finder>): Finder => ({ ...EMPTY_FINDER, ...over });

describe("rankTrips", () => {
  it("puts the listings with most of what you like first", () => {
    const rows = rankTrips(ALL, find({ likes: ["Food", "Mountains"] }), "match");
    expect(ids(rows)).toEqual(["both", "walk", "food"]);
    expect(rows[0].hits).toEqual(["Food", "Mountains"]);
  });

  it("breaks a tie by price, cheapest first", () => {
    expect(ids(rankTrips(ALL, find({ likes: ["Hiking"] }), "match"))).toEqual(["walk", "both", "food"]);
  });

  it("keeps a listing with none of what you like, last", () => {
    expect(ids(rankTrips(ALL, find({ likes: ["Desert"] }), "match"))).toHaveLength(3);
  });

  it("leaves out what does not fit a must-have", () => {
    expect(ids(rankTrips(ALL, find({ nights: { min: 11, max: 14 } }), "match"))).toEqual(["walk"]);
  });

  it("sorts by price or by length when asked", () => {
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "cheap"))).toEqual(["walk", "food", "both"]);
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "dear"))).toEqual(["both", "food", "walk"]);
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "short"))[2]).toBe("walk");
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "long"))[0]).toBe("walk");
  });

  it("puts your saved listings first in the best-match order", () => {
    expect(ids(rankTrips(ALL, find({ likes: ["Food", "Mountains"] }), "match", new Set(["food"])))).toEqual(["food", "both", "walk"]);
  });

  it("leaves saved listings where they fall in other orders", () => {
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "cheap", new Set(["both"])))).toEqual(["walk", "food", "both"]);
  });

  it("puts this season's top picks first, in their own order, in the season order", () => {
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "season", new Set(), ["both", "walk"]))).toEqual(["both", "walk", "food"]);
  });

  it("leads the best-match order with the first three top picks when nothing is liked", () => {
    const CAMP = listing("camp", { priceFromMinor: 100000 });
    const rows = rankTrips([...ALL, CAMP], EMPTY_FINDER, "match", new Set(), ["both", "food", "walk", "camp"]);
    expect(ids(rows)).toEqual(["both", "food", "walk", "camp"]);
  });

  it("keeps saved listings ahead of the top picks in the best-match order", () => {
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "match", new Set(["food"]), ["both"]))).toEqual(["food", "both", "walk"]);
  });

  it("lets what you like rank, not the top picks, once you like something", () => {
    expect(ids(rankTrips(ALL, find({ likes: ["Food"] }), "match", new Set(), ["walk"]))[0]).toBe("food");
  });

  it("orders the best-match order by your figure when you have one", () => {
    const rows = rankTrips(ALL, EMPTY_FINDER, "fit", new Set(["food"]), ["food"], { food: 40, walk: 90, both: 70 });
    expect(ids(rows)).toEqual(["walk", "both", "food"]);
    expect(rows.map((r) => r.fit)).toEqual([90, 70, 40]);
  });

  it("puts a listing with no figure last in the best-match order", () => {
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "fit", new Set(), [], { food: 40, both: 70 }))).toEqual(["both", "food", "walk"]);
  });

  it("keeps saved listings first in the saved order when you have a figure", () => {
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "match", new Set(["food"]), [], { food: 40, walk: 90, both: 70 }))[0]).toBe("food");
  });

  it("leaves the other orders alone when you have a figure", () => {
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "cheap", new Set(), [], { food: 40, walk: 90, both: 70 }))).toEqual(["walk", "food", "both"]);
    expect(ids(rankTrips(ALL, EMPTY_FINDER, "season", new Set(), ["food"], { food: 40, walk: 90, both: 70 }))[0]).toBe("food");
  });

  it("carries no figure for someone with no travel style", () => {
    expect(rankTrips(ALL, EMPTY_FINDER, "match")[0].fit).toBeNull();
  });

  it("names each order by what it does", () => {
    expect(sortLabel("fit")).toBe("Best match first");
    expect(sortLabel("match")).toBe("Saved first");
    expect(sortLabel("cheap")).toBe("Price, low to high");
  });
});

describe("steadyRows", () => {
  const before = { saved: new Set<string>(), figures: { food: 40, walk: 90, both: 70 } };

  it("keeps every listing in its place when a save lifts a figure", () => {
    const now = { saved: new Set(["food"]), figures: { food: 95, walk: 88, both: 72 } };
    const rows = steadyRows(ALL, EMPTY_FINDER, "fit", before, now);
    expect(ids(rows)).toEqual(["walk", "both", "food"]);
  });

  it("shows the figures as they are now", () => {
    const now = { saved: new Set(["food"]), figures: { food: 95, walk: 88, both: 72 } };
    expect(steadyRows(ALL, EMPTY_FINDER, "fit", before, now).map((r) => r.fit)).toEqual([88, 72, 95]);
  });

  it("keeps a new save in its place in the saved order", () => {
    const now = { saved: new Set(["both"]), figures: before.figures };
    expect(ids(steadyRows(ALL, EMPTY_FINDER, "match", before, now))).toEqual(ids(rankTrips(ALL, EMPTY_FINDER, "match")));
  });

  it("shows a figure that first appears with a save", () => {
    const rows = steadyRows(ALL, EMPTY_FINDER, "match", { saved: new Set(), figures: null }, { saved: new Set(["food"]), figures: { food: 80 } });
    expect(rows.find((r) => r.trip.id === "food")?.fit).toBe(80);
  });
});

describe("finderSorts", () => {
  it("offers best match in place of top picks when you have a figure", () => {
    expect(finderSorts(true)).toEqual(["fit", "match", "cheap", "dear", "short", "long"]);
  });

  it("offers top picks and no best match when you have no figure", () => {
    expect(finderSorts(false)).toEqual(["season", "match", "cheap", "dear", "short", "long"]);
  });

  it("starts on best match when you have a figure, else on saved first", () => {
    expect(firstSort(true)).toBe("fit");
    expect(firstSort(false)).toBe("match");
  });
});

describe("sortFor", () => {
  it("keeps the order you chose while it is on offer", () => {
    expect(sortFor("cheap", true)).toBe("cheap");
  });

  it("starts on the first order when you have chosen none", () => {
    expect(sortFor(undefined, true)).toBe("fit");
  });

  it("goes back to the first order when yours leaves the list", () => {
    expect(sortFor("season", true)).toBe("fit");
  });
});
