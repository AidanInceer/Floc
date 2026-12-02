import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import type { Hocuspocus } from "@hocuspocus/server";
import WebSocket from "ws";
import { afterEach, describe, expect, it, vi } from "vitest";

import { attachNotesLive, isOurOrigin, LIVE_NOTES_PATH } from "./live-socket";

describe("which origins may open a socket", () => {
  const hosts = ["floc.test"];

  it("refuses an http page in production and lets an https page in", () => {
    expect(isOurOrigin("http://floc.test", hosts, true, [])).toBe(false);
    expect(isOurOrigin("https://floc.test", hosts, true, [])).toBe(true);
  });

  it("lets an http page in outside production", () => {
    expect(isOurOrigin("http://floc.test", hosts, false, [])).toBe(true);
    expect(isOurOrigin("https://floc.test", hosts, false, [])).toBe(true);
  });

  it("refuses another host, another scheme and a bad origin", () => {
    expect(isOurOrigin("https://evil.example", hosts, true, [])).toBe(false);
    expect(isOurOrigin("ftp://floc.test", hosts, false, [])).toBe(false);
    expect(isOurOrigin("not a url", hosts, false, [])).toBe(false);
  });

  it("lets in an origin the deploy names as trusted", () => {
    expect(isOurOrigin("http://192.168.0.5:3000", hosts, true, ["http://192.168.0.5:3000"])).toBe(true);
  });
});

describe("the upgrade gate", () => {
  let server: Server;

  afterEach(async () => {
    server.closeAllConnections();
    await new Promise((done) => server.close(done));
  });

  const knock = (url: string) =>
    new Promise<number>((done) => {
      const socket = new WebSocket(url);
      socket.on("unexpected-response", (_req, res) => done(res.statusCode ?? 0));
      socket.on("error", () => {});
    });

  it("answers 429 and never reaches a session lookup when the address is over its limit", async () => {
    const handleConnection = vi.fn();
    server = createServer();
    attachNotesLive(server, { handleConnection } as unknown as Hocuspocus, undefined, () => false);
    await new Promise<void>((done) => server.listen(0, done));

    const status = await knock(`ws://127.0.0.1:${(server.address() as AddressInfo).port}${LIVE_NOTES_PATH}`);

    expect(status).toBe(429);
    expect(handleConnection).not.toHaveBeenCalled();
  });
});
