import assert from "node:assert/strict";
import test from "node:test";

import { commercePageMetadata, transactionalCommercePageMetadata } from "./page-metadata.ts";
import type { CommerceStoreAdapter } from "./types.ts";

const mockAdapter = { mode: "mock" } as CommerceStoreAdapter;
const medusaAdapter = { mode: "medusa" } as CommerceStoreAdapter;

test("catalog metadata blocks indexing for mock and Medusa TEST catalogs", () => {
  assert.deepEqual(
    commercePageMetadata({
      adapter: mockAdapter,
      description: "d",
      locale: "he",
      path: "/shop",
      title: "t",
    }).robots,
    { follow: false, index: false },
  );
  assert.deepEqual(
    commercePageMetadata({
      adapter: medusaAdapter,
      description: "d",
      locale: "ru",
      path: "/shop",
      testCatalog: true,
      title: "t",
    }).robots,
    { follow: false, index: false },
  );
  assert.equal(
    commercePageMetadata({
      adapter: medusaAdapter,
      description: "d",
      locale: "he",
      path: "/shop",
      testCatalog: false,
      title: "t",
    }).robots,
    undefined,
  );
});

test("disabled commerce is noindex and localized catalog routes have exact alternates", () => {
  const metadata = commercePageMetadata({
    adapter: null,
    description: "d",
    locale: "ru",
    path: "/shop/products/verified-handle",
    title: "t",
  });

  assert.deepEqual(metadata.robots, { follow: false, index: false });
  assert.deepEqual(metadata.alternates, {
    canonical: "/ru/shop/products/verified-handle",
    languages: {
      he: "/he/shop/products/verified-handle",
      ru: "/ru/shop/products/verified-handle",
      "x-default": "/he/shop/products/verified-handle",
    },
  });
});

test("cart and checkout metadata are always noindex and nofollow", () => {
  assert.deepEqual(transactionalCommercePageMetadata({ description: "d", title: "t" }).robots, {
    follow: false,
    index: false,
  });
});
