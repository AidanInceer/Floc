import { describe, expect, it, vi } from "vitest";

const apply = vi.hoisted(() => ({ appStore: vi.fn(async () => 200), play: vi.fn(async () => 200) }));

vi.mock("@/server/billing/store/store-notifications", () => ({
  applyAppStoreNotification: apply.appStore,
  applyPlayNotification: apply.play,
}));

import { POST as appStore } from "./app-store/route";
import { POST as play } from "./play/route";

const big = () => new Request("http://floc.test/api/billing/x", { method: "POST", body: "x".repeat(300_000) });

describe("store notification bodies (#843)", () => {
  it("answers 413 to an oversized App Store body", async () => {
    expect((await appStore(big())).status).toBe(413);
    expect(apply.appStore).not.toHaveBeenCalled();
  });

  it("answers 413 to an oversized Play body", async () => {
    expect((await play(big())).status).toBe(413);
    expect(apply.play).not.toHaveBeenCalled();
  });

  it("still passes a normal body on", async () => {
    const ok = new Request("http://floc.test/api/billing/x", { method: "POST", body: JSON.stringify({ signedPayload: "a" }) });
    expect((await appStore(ok)).status).toBe(200);
    expect(apply.appStore).toHaveBeenCalledWith({ signedPayload: "a" });
  });
});
