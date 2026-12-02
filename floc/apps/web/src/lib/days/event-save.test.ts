import { describe, expect, it, vi } from "vitest";

import { flushOnClose, runEventSave, saveStatusLabel } from "./event-save";

describe("runEventSave", () => {
  it("reports saved when the action resolves", async () => {
    const action = vi.fn().mockResolvedValue(undefined);
    const data = new FormData();
    await expect(runEventSave(action, data)).resolves.toBe("saved");
    expect(action).toHaveBeenCalledWith(data);
  });

  it("reports failed when the action throws", async () => {
    const action = vi.fn().mockRejectedValue(new Error("down"));
    await expect(runEventSave(action, new FormData())).resolves.toBe("failed");
  });
});

describe("flushOnClose", () => {
  it("saves a pending edit with a title", () => {
    expect(flushOnClose({ dirty: true, title: "Dinner" })).toBe("save");
  });

  it("drops a pending edit with no title", () => {
    expect(flushOnClose({ dirty: true, title: "  " })).toBe("drop");
  });

  it("drops when nothing is pending", () => {
    expect(flushOnClose({ dirty: false, title: "Dinner" })).toBe("drop");
  });
});

describe("saveStatusLabel", () => {
  it("never says Saved while an edit waits, saves or has failed", () => {
    expect(saveStatusLabel("waiting")).not.toBe("Saved");
    expect(saveStatusLabel("saving")).toBe("Saving…");
    expect(saveStatusLabel("failed")).not.toBe("Saved");
    expect(saveStatusLabel("saved")).toBe("Saved");
  });
});
