import { describe, expect, it } from "vitest";

import { deleteExpensePrompt } from "./delete-prompt";

describe("the delete expense prompt", () => {
  it("names the expense and offers Cancel and Delete", () => {
    const prompt = deleteExpensePrompt("Dinner", () => undefined);
    expect(prompt.title).toBe("Delete Dinner?");
    expect(prompt.buttons.map((b) => b.text)).toEqual(["Cancel", "Delete"]);
  });

  it("falls back to a plain title for a blank name", () => {
    expect(deleteExpensePrompt("  ", () => undefined).title).toBe("Delete this expense?");
  });

  it("deletes only when Delete is pressed", () => {
    let deleted = 0;
    const prompt = deleteExpensePrompt("Dinner", () => (deleted += 1));
    prompt.buttons[0]?.onPress?.();
    expect(deleted).toBe(0);
    prompt.buttons[1]?.onPress?.();
    expect(deleted).toBe(1);
  });
});
