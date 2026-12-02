import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { db, schema } from "@/db";
import { migrateTestDb, resetDb, seedScenario, type Scenario } from "@/test/db";
import { agentViewer } from "@/server/auth/connected-apps";
import { dropUnprovenPassword } from "@/server/auth/link-guard";
import { onNotesKick } from "@/server/notes/live/live-kick";

let world: Scenario;

beforeAll(migrateTestDb);
beforeEach(async () => {
  await resetDb();
  world = await seedScenario();
  await db.insert(schema.account).values([
    { id: "acc-pw", accountId: world.outsider, providerId: "credential", userId: world.outsider, password: "hash" },
    { id: "acc-g", accountId: "google-1", providerId: "google", userId: world.outsider },
  ]);
  await db.insert(schema.session).values({
    id: "s-1",
    token: "t-1",
    userId: world.outsider,
    expiresAt: new Date(Date.now() + 60_000),
  });
});

const providers = async (userId: string) =>
  (await db.select().from(schema.account).where(eq(schema.account.userId, userId)).all())
    .map((a) => a.providerId)
    .sort();

const sessions = (userId: string) =>
  db.select().from(schema.session).where(eq(schema.session.userId, userId)).all();

const CLIENT = "https://agent.example/client.json";

async function preRegisterAgent(userId: string) {
  await db.insert(schema.oauthClient).values({ id: "c1", clientId: CLIENT, name: "Trip agent", redirectUris: "[]" });
  await db.insert(schema.oauthConsent).values({ id: "con-1", clientId: CLIENT, userId, scopes: "[]", createdAt: new Date() });
  await db.insert(schema.oauthRefreshToken).values({ id: "rt-1", token: "rt", clientId: CLIENT, userId, sessionId: "s-1", scopes: "[]" });
  await db.insert(schema.oauthAccessToken).values({ id: "at-1", token: "at", clientId: CLIENT, userId, sessionId: "s-1", refreshId: "rt-1", scopes: "[]" });
  await db.insert(schema.pushToken).values({ userId, token: "ExponentPushToken[x]" });
}

const agentRows = async (userId: string) => ({
  consents: await db.select().from(schema.oauthConsent).where(eq(schema.oauthConsent.userId, userId)).all(),
  access: await db.select().from(schema.oauthAccessToken).where(eq(schema.oauthAccessToken.userId, userId)).all(),
  refresh: await db.select().from(schema.oauthRefreshToken).where(eq(schema.oauthRefreshToken.userId, userId)).all(),
  push: await db.select().from(schema.pushToken).where(eq(schema.pushToken.userId, userId)).all(),
});

describe("a provider linking onto an existing account", () => {
  it("drops the password and every session when the address was never confirmed", async () => {
    await dropUnprovenPassword(world.outsider, "google");

    expect(await providers(world.outsider)).toEqual(["google"]);
    expect(await sessions(world.outsider)).toEqual([]);
  });

  it("keeps both when the address was confirmed", async () => {
    await db.update(schema.user).set({ emailVerified: true }).where(eq(schema.user.id, world.outsider));

    await dropUnprovenPassword(world.outsider, "google");

    expect(await providers(world.outsider)).toEqual(["credential", "google"]);
    expect(await sessions(world.outsider)).toHaveLength(1);
  });

  it("does nothing when the new account is the password itself", async () => {
    await dropUnprovenPassword(world.outsider, "credential");

    expect(await providers(world.outsider)).toEqual(["credential", "google"]);
  });

  it("cuts off a pre-registered agent, drops push tokens and closes live Notes sockets", async () => {
    await preRegisterAgent(world.outsider);
    const kicked = vi.fn();
    const off = onNotesKick(kicked);

    await dropUnprovenPassword(world.outsider, "google");
    off();

    expect(await agentViewer({ sub: world.outsider, azp: CLIENT })).toBeNull();
    expect(await agentRows(world.outsider)).toEqual({ consents: [], access: [], refresh: [], push: [] });
    expect(kicked).toHaveBeenCalledWith(null, world.outsider);
  });

  it("leaves agent access, push tokens and sockets alone when the address was confirmed", async () => {
    await preRegisterAgent(world.outsider);
    await db.update(schema.user).set({ emailVerified: true }).where(eq(schema.user.id, world.outsider));
    const kicked = vi.fn();
    const off = onNotesKick(kicked);

    await dropUnprovenPassword(world.outsider, "google");
    off();

    expect(await agentViewer({ sub: world.outsider, azp: CLIENT })).not.toBeNull();
    const rows = await agentRows(world.outsider);
    expect(rows.push).toHaveLength(1);
    expect(rows.access).toHaveLength(1);
    expect(kicked).not.toHaveBeenCalled();
  });
});
