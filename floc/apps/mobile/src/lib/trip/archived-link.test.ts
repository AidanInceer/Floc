import { describe, expect, it } from "vitest";

import { showArchivedLink } from "./archived-link";

describe("the Archived trips link", () => {
  it("shows when there are live trips", () => {
    expect(showArchivedLink({ liveCount: 2, archivedCount: 0 })).toBe(true);
  });

  it("shows when every trip is archived", () => {
    expect(showArchivedLink({ liveCount: 0, archivedCount: 3 })).toBe(true);
  });

  it("hides when there are no trips at all", () => {
    expect(showArchivedLink({ liveCount: 0, archivedCount: 0 })).toBe(false);
  });
});
