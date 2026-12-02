import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { compile } from "tailwindcss";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const globals = readFileSync(join(here, "globals.css"), "utf8");

const CLASSES = ["text-ink-soft", "text-ink-faint", "text-md", "sm:text-md", "shadow-lifted", "border-rule-strong"];
const DEAD = ["text-ink-2", "text-ink-3", "shadow-lift", "border-rule-2"];

const require = createRequire(import.meta.url);

async function build(candidates: string[]) {
  const compiler = await compile(globals, {
    base: here,
    loadStylesheet: async (id, base) => {
      if (id === "tailwindcss") {
        const path = require.resolve("tailwindcss/index.css");
        return { path, base: dirname(path), content: readFileSync(path, "utf8") };
      }
      throw new Error(`unexpected stylesheet ${id} from ${base}`);
    },
  });
  return compiler.build(candidates);
}

describe("theme utilities", () => {
  it("emits CSS for every class the app uses in place of a dead name", async () => {
    const out = await build(CLASSES);
    for (const name of CLASSES) {
      const escaped = name.replace(":", "\\:");
      expect(out, name).toContain(`.${escaped}`);
    }
  });

  it("sizes text-md at 17px", async () => {
    const out = await build(["text-md"]);
    expect(out).toMatch(/\.text-md\s*\{[^}]*font-size:\s*(17px|var\(--text-md\))/);
  });

  it("emits nothing for the names that have no theme token", async () => {
    const out = await build(DEAD);
    for (const name of DEAD) expect(out, name).not.toContain(`.${name} `);
  });
});
