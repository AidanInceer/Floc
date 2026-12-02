import { beforeEach, describe, expect, it, vi } from "vitest";

const constructEventAsync = vi.fn();

vi.mock("@/server/billing/billing", () => ({
  stripe: () => ({ webhooks: { constructEventAsync } }),
  recordSubscription: vi.fn(),
  userIdForCustomer: vi.fn(),
}));

import { POST } from "./route";

beforeEach(() => {
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  constructEventAsync.mockReset();
});

describe("the Stripe webhook (#843)", () => {
  it("answers 413 to an oversized body without verifying it", async () => {
    const response = await POST(
      new Request("http://floc.test/api/billing/webhook", {
        method: "POST",
        headers: { "stripe-signature": "t=1,v1=x" },
        body: "x".repeat(1_100_000),
      }),
    );
    expect(response.status).toBe(413);
    expect(constructEventAsync).not.toHaveBeenCalled();
  });
});
