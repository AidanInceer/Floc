import { describe, expect, it } from "vitest";

import { readCappedText } from "./request-body";

const post = (body: BodyInit | null, headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/inbound", { method: "POST", body, headers });

describe("capped text bodies (#843)", () => {
  it("reads a body under the cap", async () => {
    expect(await readCappedText(post("héllo"), 100)).toBe("héllo");
  });

  it("refuses a body whose length header is over the cap", async () => {
    expect(await readCappedText(post("x", { "content-length": "101" }), 100)).toBeNull();
  });

  it("stops reading a stream once it passes the cap", async () => {
    let pulls = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulls += 1;
        controller.enqueue(new Uint8Array(40));
      },
    });
    const request = new Request("http://localhost/api/inbound", { method: "POST", body: stream, duplex: "half" } as RequestInit);
    expect(await readCappedText(request, 100)).toBeNull();
    expect(pulls).toBeLessThan(10);
  });
});
