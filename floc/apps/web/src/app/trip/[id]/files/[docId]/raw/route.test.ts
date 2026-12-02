import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { findTripAccess } from "@/server/access";
import { saveDocument } from "@/server/documents/document-save";
import { listDocuments, setDocumentName } from "@/server/documents/documents";
import { migrateTestDb, resetDb, seedScenario, signIn, type Scenario } from "@/test/db";

import { GET } from "./route";

let world: Scenario;
const previousDir = process.env.FLOC_FILES_DIR;
const PDF = new TextEncoder().encode("%PDF-1.7");

beforeAll(migrateTestDb);
afterAll(() => {
  process.env.FLOC_FILES_DIR = previousDir;
});
beforeEach(async () => {
  process.env.FLOC_FILES_DIR = await mkdtemp(path.join(tmpdir(), "floc-raw-"));
  await resetDb();
  world = await seedScenario();
  signIn(world.member);
});

async function upload(): Promise<number> {
  const access = (await findTripAccess(world.ours.id, world.member))!;
  expect(await saveDocument(access, { name: "ferry.pdf", mimeType: "application/pdf", bytes: PDF, category: "travel", shared: true })).toBeNull();
  return (await listDocuments(world.ours.id, world.member))[0]!.id;
}

const get = (docId: number) =>
  GET(new Request(`http://floc.test/trip/${world.ours.id}/files/${docId}/raw`), {
    params: Promise.resolve({ id: String(world.ours.id), docId: String(docId) }),
  });

describe("the raw file route (#843)", () => {
  it("strips quotes and backslashes from the download name", async () => {
    const id = await upload();
    await setDocumentName(id, String.raw`a\b"c.pdf`);
    const disposition = (await get(id)).headers.get("content-disposition")!;
    expect(disposition.split(";")[1]).toBe(' filename="abc.pdf"');
  });

  it("answers 404 to a signed-in non-member", async () => {
    const id = await upload();
    signIn(world.outsider);
    expect((await get(id)).status).toBe(404);
  });

  it("answers 401 to nobody signed in", async () => {
    const id = await upload();
    signIn(null);
    expect((await get(id)).status).toBe(401);
  });
});
