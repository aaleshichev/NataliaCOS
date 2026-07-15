import assert from "node:assert/strict";
import test from "node:test";

import { commercePageMetadata, transactionalCommercePageMetadata } from "./page-metadata.ts";
import type { CommerceStoreAdapter } from "./types.ts";

const mockAdapter = { mode: "mock" } as CommerceStoreAdapter;
const medusaAdapter = { mode: "medusa" } as CommerceStoreAdapter;

test("catalog metadata blocks indexing for mock and Medusa TEST catalogs", () => {
  assert.deepEqual(
    commercePageMetadata({ adapter: mockAdapter, description: "d", title: "t" }).robots,
    { follow: false, index: false },
  );
  assert.deepEqual(
    commercePageMetadata({
      adapter: medusaAdapter,
      description: "d",
      testCatalog: true,
      title: "t",
    }).robots,
    { follow: false, index: false },
  );
  assert.equal(
    commercePageMetadata({
      adapter: medusaAdapter,
      description: "d",
      testCatalog: false,
      title: "t",
    }).robots,
    undefined,
  );
});

test("cart and checkout metadata are always noindex and nofollow", () => {
  assert.deepEqual(transactionalCommercePageMetadata({ description: "d", title: "t" }).robots, {
    follow: false,
    index: false,
  });
});
