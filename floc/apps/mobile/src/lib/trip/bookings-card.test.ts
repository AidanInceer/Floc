import { describe, expect, it } from "vitest";

import { showBookings } from "./bookings-card";

describe("the bookings card on the Overview", () => {
  it("shows for a trip with stops that has not ended", () => {
    expect(showBookings({ legCount: 2, ended: false })).toBe(true);
  });

  it("hides once the trip has ended", () => {
    expect(showBookings({ legCount: 2, ended: true })).toBe(false);
  });

  it("hides with no stops", () => {
    expect(showBookings({ legCount: 0, ended: false })).toBe(false);
  });
});
