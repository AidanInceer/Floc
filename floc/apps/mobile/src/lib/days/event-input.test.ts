import { describe, expect, it } from "vitest";

import { eventInput } from "./event-input";

const draft = {
  type: "transport" as const,
  title: "Flight home",
  time: "09:00",
  allDay: false,
  note: null,
};

describe("eventInput", () => {
  it("keeps the transport mode and end time of the event being edited (#848)", () => {
    const input = eventInput(draft, { transportType: "flight", endTime: "11:30" });
    expect(input.transportType).toBe("flight");
    expect(input.endTime).toBe("11:30");
    expect(input.title).toBe("Flight home");
  });

  it("leaves both empty for a new event", () => {
    const input = eventInput(draft);
    expect(input.transportType).toBeNull();
    expect(input.endTime).toBeNull();
  });
});
