import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { parseMedusaProductMetadata } from "./metadata.ts";

const representativeBackendSeedMetadata: unknown = JSON.parse(
  readFileSync(
    new URL(
      "../../../../../commerce/contracts/test-catalog-serum-metadata.fixture.json",
      import.meta.url,
    ),
    "utf8",
  ),
);

test("representative canonical backend seed metadata parses in the storefront", () => {
  const parsed = parseMedusaProductMetadata(representativeBackendSeedMetadata);

  assert.ok(parsed);
  assert.equal(parsed.brand, "mesoestetic");
  assert.deepEqual(parsed.skinConcernTags, ["pigmentation", "dryness"]);
  assert.equal(parsed.faq.length, 3);
});

test("legacy sparse backend metadata fails closed", () => {
  assert.equal(
    parseMedusaProductMetadata({
      brand: "natalya-curated",
      catalogMode: "test",
      productKind: "showcase",
      skinConcernTags: ["dryness-dehydration"],
    }),
    null,
  );
});
