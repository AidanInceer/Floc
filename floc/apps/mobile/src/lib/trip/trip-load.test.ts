import { describe, expect, it } from "vitest";

import { COULD_NOT_CONNECT, joinProblem, tripLoad } from "./trip-load";

const rejected = (code?: string) => ({ data: code ? { code } : undefined });

describe("what the trip screen does with its query", () => {
  it("keeps the trip open when a refresh fails and cached data exists", () => {
    expect(tripLoad({ isError: true, hasData: true, error: rejected() })).toBe("show");
    expect(tripLoad({ isError: true, hasData: true, error: rejected("INTERNAL_SERVER_ERROR") })).toBe("show");
  });

  it("leaves the trip when the server says not found or forbidden", () => {
    expect(tripLoad({ isError: true, hasData: false, error: rejected("NOT_FOUND") })).toBe("leave");
    expect(tripLoad({ isError: true, hasData: false, error: rejected("FORBIDDEN") })).toBe("leave");
    expect(tripLoad({ isError: true, hasData: true, error: rejected("NOT_FOUND") })).toBe("leave");
    expect(tripLoad({ isError: true, hasData: true, error: rejected("FORBIDDEN") })).toBe("leave");
  });

  it("shows the retry view on a network error with no cached trip", () => {
    expect(tripLoad({ isError: true, hasData: false, error: rejected() })).toBe("retry");
  });

  it("shows the trip when there is no error", () => {
    expect(tripLoad({ isError: false, hasData: false, error: null })).toBe("show");
    expect(tripLoad({ isError: false, hasData: true, error: null })).toBe("show");
  });
});

describe("what join says about a failed request", () => {
  it("says it could not connect on a network error", () => {
    expect(joinProblem(rejected(), "x")).toBe(COULD_NOT_CONNECT);
  });

  it("passes a bad request message through", () => {
    expect(joinProblem({ data: { code: "BAD_REQUEST" }, message: "Bad token" }, "dead")).toBe("Bad token");
  });

  it("calls any other server answer a dead link", () => {
    expect(joinProblem({ data: { code: "NOT_FOUND" }, message: "m" }, "dead")).toBe("dead");
  });
});
