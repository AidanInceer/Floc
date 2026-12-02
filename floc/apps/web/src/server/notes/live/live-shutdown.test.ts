import * as Y from "yjs";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { pageDocumentName } from "@floc/core/notes/live/live-names";
import { PAGE_FRAGMENT } from "@floc/core/notes/pages/page-yjs";
import { loadPages } from "@/server/notes/pages/pages-read";
import { migrateTestDb, resetDb, seedScenario, type Scenario } from "@/test/db";
import { createNotesLive } from "./notes-live";
import { loadPageState } from "./page-live-store";
import { shutdownLive } from "./live-shutdown";

let world: Scenario;
let pageId: number;

beforeAll(migrateTestDb);
beforeEach(async () => {
  await resetDb();
  world = await seedScenario();
  pageId = (await loadPages(world.ours.id, world.admin)).pages[0].id;
});

describe("shutdownLive", () => {
  it("writes a Notes edit made just before shutdown to the database before exit", async () => {
    const live = createNotesLive({ resolveUser: async () => world.admin, debounce: 60_000 });
    const connection = await live.openDirectConnection(pageDocumentName(world.ours.id, pageId), { userId: world.admin, checkedAt: Date.now() });
    await connection.transact((doc) => {
      const paragraph = new Y.XmlElement("paragraph");
      paragraph.insert(0, [new Y.XmlText("typed just before deploy")]);
      doc.getXmlFragment(PAGE_FRAGMENT).insert(0, [paragraph]);
    });
    const before = await loadPageState(pageId);
    const exit = vi.fn();

    await shutdownLive({ live, closeServer: async () => {}, stopTracing: async () => {}, exit });

    const after = await loadPageState(pageId);
    expect(after.state).not.toBeNull();
    expect(after.state).not.toEqual(before.state);
    expect(after.body).toContain("typed just before deploy");
    expect(exit).toHaveBeenCalledWith(0);
  });

  it("stops tracing before it exits", async () => {
    const order: string[] = [];
    const live = createNotesLive({ resolveUser: async () => world.admin });
    await shutdownLive({
      live,
      closeServer: async () => {},
      stopTracing: async () => void order.push("tracing"),
      exit: () => order.push("exit"),
    });
    expect(order).toEqual(["tracing", "exit"]);
  });

  it("exits within the grace period when a save hangs", async () => {
    vi.useFakeTimers();
    const hung = new Promise<void>(() => {});
    const live = {
      closeConnections: vi.fn(),
      documents: new Map([["a", { name: "a" }]]),
      debouncer: { isDebounced: () => true, executeNow: () => hung },
    } as never;
    const exit = vi.fn();
    void shutdownLive({ live, closeServer: async () => {}, stopTracing: async () => {}, exit, graceMs: 10_000 });
    await vi.advanceTimersByTimeAsync(9_999);
    expect(exit).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(exit).toHaveBeenCalledWith(0);
    vi.useRealTimers();
  });
});
