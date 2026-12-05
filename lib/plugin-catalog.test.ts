import { test } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";

import catalog from "@/content/plugin-catalog.json";

/**
 * The catalog is consumed by the CLI's `plugin-catalog-cloud.ts`, whose row
 * schema is the contract: a row without `repo` or `ref` is skipped by every
 * client, so the curated file must only contain installable rows. Validating
 * here (CI) keeps the runtime route a dumb JSON serve.
 */
const rowSchema = z.object({
  name: z.string().min(1),
  repo: z.string().min(1),
  ref: z.string().min(1),
  path: z.string().optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
  category: z.string().optional(),
  homepage: z.string().optional(),
  license: z.string().optional(),
  integration: z.unknown().optional(),
});

test("every catalog row is installable and matches the client contract", () => {
  const rows = catalog.plugins;
  assert.ok(
    Array.isArray(rows) && rows.length > 0,
    "catalog must not be empty",
  );
  for (const [index, row] of rows.entries()) {
    const parsed = rowSchema.safeParse(row);
    assert.ok(
      parsed.success,
      `row ${index} (${(row as { name?: string }).name}) failed: ${parsed.error?.message}`,
    );
  }
});

test("catalog names are unique", () => {
  const names = catalog.plugins.map((row) => row.name);
  assert.equal(new Set(names).size, names.length, "duplicate plugin name");
});
