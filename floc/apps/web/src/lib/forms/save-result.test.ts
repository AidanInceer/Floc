import { describe, expect, it } from "vitest";

import { SAVE_FAILED, addPlace, saveError, settleSave } from "./save-result";

describe("a save that has to work before a form closes (#850)", () => {
  it("counts an empty result as saved", () => {
    expect(saveError(undefined)).toBeNull();
    expect(saveError({})).toBeNull();
  });

  it("reads the refusal out of a result", () => {
    expect(saveError({ error: "Enter an amount, such as 450." })).toBe("Enter an amount, such as 450.");
  });

  it("returns the refusal a save gives back, so the form can show it", async () => {
    expect(await settleSave(async () => ({ error: "Enter an amount, such as 450." }))).toEqual({
      error: "Enter an amount, such as 450.",
    });
  });

  it("returns no error when the save worked", async () => {
    expect(await settleSave(async () => undefined)).toEqual({});
  });

  it("turns a thrown save into a plain sentence rather than losing the form", async () => {
    expect(
      await settleSave(async () => {
        throw new Error("boom");
      }),
    ).toEqual({ error: SAVE_FAILED });
  });
});

describe("a place typed without pressing Add (#850)", () => {
  it("is added to the list on Next", () => {
    expect(addPlace(["Lisbon"], "  Porto ", 5)).toEqual(["Lisbon", "Porto"]);
  });

  it("leaves the list alone when nothing was typed", () => {
    expect(addPlace(["Lisbon"], "   ", 5)).toEqual(["Lisbon"]);
  });

  it("does not add the same place twice, whatever its case", () => {
    expect(addPlace(["Lisbon"], "lisbon", 5)).toEqual(["Lisbon"]);
  });

  it("does not pass the cap", () => {
    expect(addPlace(["A", "B"], "C", 2)).toEqual(["A", "B"]);
  });
});
