import assert from "node:assert/strict";
import test from "node:test";

import { hasSanityContentConfig } from "./client-config.ts";

test("accepts a complete public Sanity configuration", () => {
  assert.equal(
    hasSanityContentConfig({
      NEXT_PUBLIC_SANITY_DATASET: "production",
      NEXT_PUBLIC_SANITY_PROJECT_ID: "project123",
    }),
    true,
  );
});

test("keeps a private Sanity configuration fail-closed without a viewer token", () => {
  assert.equal(
    hasSanityContentConfig({
      SANITY_SERVER_DATASET: "production",
      SANITY_SERVER_PROJECT_ID: "project123",
    }),
    false,
  );
});

test("accepts a private Sanity configuration with a server-only viewer token", () => {
  assert.equal(
    hasSanityContentConfig({
      SANITY_SERVER_DATASET: "production",
      SANITY_SERVER_PROJECT_ID: "project123",
      SANITY_SERVER_READ_TOKEN: "viewer-token",
    }),
    true,
  );
});

test("rejects partial or blank Sanity configuration", () => {
  assert.equal(
    hasSanityContentConfig({
      NEXT_PUBLIC_SANITY_DATASET: "production",
      NEXT_PUBLIC_SANITY_PROJECT_ID: " ",
    }),
    false,
  );
});

test("never mixes a partial server configuration with the public pair", () => {
  assert.equal(
    hasSanityContentConfig({
      NEXT_PUBLIC_SANITY_DATASET: "public-production",
      NEXT_PUBLIC_SANITY_PROJECT_ID: "public-project",
      SANITY_SERVER_PROJECT_ID: "private-project",
      SANITY_SERVER_READ_TOKEN: "viewer-token",
    }),
    false,
  );
});
