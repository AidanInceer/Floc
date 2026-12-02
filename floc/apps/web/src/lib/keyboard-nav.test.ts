import { describe, expect, it } from "vitest";

import { gridTarget, rovingStop, stepIndex } from "./keyboard-nav";

describe("stepIndex", () => {
  it("moves to the next item on ArrowDown and wraps at the end", () => {
    expect(stepIndex("ArrowDown", 0, 3, "vertical")).toBe(1);
    expect(stepIndex("ArrowDown", 2, 3, "vertical")).toBe(0);
  });

  it("moves to the previous item on ArrowUp and wraps at the start", () => {
    expect(stepIndex("ArrowUp", 1, 3, "vertical")).toBe(0);
    expect(stepIndex("ArrowUp", 0, 3, "vertical")).toBe(2);
  });

  it("jumps to the first and last item on Home and End", () => {
    expect(stepIndex("Home", 2, 4)).toBe(0);
    expect(stepIndex("End", 0, 4)).toBe(3);
  });

  it("ignores sideways arrows on a vertical menu", () => {
    expect(stepIndex("ArrowLeft", 1, 3, "vertical")).toBeNull();
    expect(stepIndex("ArrowRight", 1, 3, "vertical")).toBeNull();
  });

  it("takes sideways arrows on a row of tabs", () => {
    expect(stepIndex("ArrowRight", 0, 3)).toBe(1);
    expect(stepIndex("ArrowLeft", 0, 3)).toBe(2);
    expect(stepIndex("ArrowDown", 0, 3)).toBe(1);
    expect(stepIndex("ArrowUp", 1, 3)).toBe(0);
  });

  it("ignores other keys and empty lists", () => {
    expect(stepIndex("a", 0, 3)).toBeNull();
    expect(stepIndex("ArrowDown", 0, 0)).toBeNull();
  });
});

describe("rovingStop", () => {
  it("keeps the item last focused while it is still there", () => {
    expect(rovingStop(["a", "b", "c"], "a", "c")).toBe("c");
  });

  it("falls back to the chosen item, then the first", () => {
    expect(rovingStop(["a", "b", "c"], "b", "z")).toBe("b");
    expect(rovingStop(["a", "b", "c"], null, null)).toBe("a");
  });

  it("has no stop when nothing can be focused", () => {
    expect(rovingStop<string>([], null, null)).toBeNull();
  });
});

describe("gridTarget", () => {
  const weeks = [
    [null, null, "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05"],
    ["2026-03-06", "2026-03-07", "2026-03-08", "2026-03-09", "2026-03-10", "2026-03-11", "2026-03-12"],
    ["2026-03-13", "2026-03-14", "2026-03-15", "2026-03-16", "2026-03-17", "2026-03-18", "2026-03-19"],
  ];
  const all = () => true;

  it("moves a day with the left and right arrows", () => {
    expect(gridTarget("ArrowRight", weeks, "2026-03-08", all)).toBe("2026-03-09");
    expect(gridTarget("ArrowLeft", weeks, "2026-03-08", all)).toBe("2026-03-07");
  });

  it("moves a week with the up and down arrows", () => {
    expect(gridTarget("ArrowDown", weeks, "2026-03-08", all)).toBe("2026-03-15");
    expect(gridTarget("ArrowUp", weeks, "2026-03-08", all)).toBe("2026-03-01");
  });

  it("stays put at the edge of the month", () => {
    expect(gridTarget("ArrowLeft", weeks, "2026-03-01", all)).toBeNull();
    expect(gridTarget("ArrowDown", weeks, "2026-03-15", all)).toBeNull();
    expect(gridTarget("ArrowUp", weeks, "2026-03-02", all)).toBeNull();
  });

  it("skips days that cannot be focused", () => {
    const live = (d: string) => d !== "2026-03-09";
    expect(gridTarget("ArrowRight", weeks, "2026-03-08", live)).toBe("2026-03-10");
  });

  it("goes to the first and last day of the week on Home and End", () => {
    expect(gridTarget("Home", weeks, "2026-03-04", all)).toBe("2026-03-01");
    expect(gridTarget("End", weeks, "2026-03-08", all)).toBe("2026-03-12");
  });

  it("ignores other keys and dates outside the month", () => {
    expect(gridTarget("a", weeks, "2026-03-08", all)).toBeNull();
    expect(gridTarget("ArrowRight", weeks, "2026-04-01", all)).toBeNull();
  });
});
