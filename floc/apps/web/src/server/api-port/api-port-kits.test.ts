import { beforeAll, beforeEach, expect, it, vi } from "vitest";

const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ revalidatePath, revalidateTag: () => {} }));

import { db, schema } from "@/db";
import { webPort } from "@/server/api-port/api-port";
import { migrateTestDb, resetDb, seedScenario, type Scenario } from "@/test/db";

let world: Scenario;

beforeAll(migrateTestDb);
beforeEach(async () => {
  await resetDb();
  world = await seedScenario();
  revalidatePath.mockClear();
});

it("refreshes the packing lists page when a bag is saved as a list from a trip", async () => {
  expect(await webPort.savePackingKit(world.admin, world.ours.id, "Camping")).toBe(true);

  expect(revalidatePath).toHaveBeenCalledWith("/lists/packing");
});

it("refreshes the packing lists page when a saved list is deleted", async () => {
  const made = await webPort.createKit(world.member, "Gym");
  revalidatePath.mockClear();

  await webPort.deleteKit(world.member, made!.id);

  expect(revalidatePath).toHaveBeenCalledWith("/lists/packing");
});

it("refreshes the packing lists page once for a saved list, not once per item", async () => {
  await webPort.addPackingLine(world.admin, world.ours.id, { label: "Head torch", category: "other", mine: true });
  await webPort.addPackingLine(world.admin, world.ours.id, { label: "Dry bag", category: "other", mine: true });
  revalidatePath.mockClear();

  await webPort.savePackingKit(world.admin, world.ours.id, "Camping");

  expect(revalidatePath.mock.calls.filter(([path]) => path === "/lists/packing")).toHaveLength(1);
  expect((await db.select().from(schema.packingKitItem).all()).length).toBe(2);
});

it("refreshes the trip overview when the phone sets availability", async () => {
  await webPort.setAvailability(world.admin, world.ours.id, ["2026-07-01"], true);

  expect(revalidatePath).toHaveBeenCalledWith(`/trip/${world.ours.id}/overview`);
});

it("refreshes the profile when the phone renames you", async () => {
  await webPort.renameMe(world.admin, "Ada L");

  expect(revalidatePath).toHaveBeenCalledWith("/profile");
});
