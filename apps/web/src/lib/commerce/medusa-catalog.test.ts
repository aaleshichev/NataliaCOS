import assert from "node:assert/strict";
import test from "node:test";

import { getMockCommerceCatalog } from "./mock-catalog.ts";
import { mapMedusaCatalog } from "./medusa-catalog.ts";

const mockProduct = getMockCommerceCatalog().products[0];
const sourceEnrichment = mockProduct?.enrichment;
assert.ok(mockProduct && sourceEnrichment);

const row = {
  handle: mockProduct.handle,
  id: "prod_live_contract",
  images: [],
  metadata: mockProduct.metadata,
  variants: [
    {
      allow_backorder: false,
      calculated_price: { calculated_amount: 289, currency_code: "ils" },
      id: "variant_live_contract",
      inventory_quantity: 3,
      manage_inventory: true,
      title: "Default",
    },
  ],
};

test("maps only metadata-valid, Sanity-enriched Medusa products", () => {
  const catalog = mapMedusaCatalog({
    enrichmentByHandle: {
      [mockProduct.handle]: { ...sourceEnrichment, source: "sanity" },
    },
    products: [row],
    region: { countries: [{ iso_2: "il" }], currency_code: "ils", id: "reg_il" },
  });

  assert.equal(catalog.products.length, 1);
  assert.equal(catalog.products[0]?.price.amount, 289);
  assert.equal(catalog.products[0]?.inventory, "in-stock");
  assert.equal(catalog.policy, null);
});

test("filters a product when mandatory Sanity enrichment is missing", () => {
  const catalog = mapMedusaCatalog({
    enrichmentByHandle: {},
    products: [row],
    region: { countries: [{ iso_2: "il" }], currency_code: "ils", id: "reg_il" },
  });
  assert.deepEqual(catalog.products, []);
  assert.equal(catalog.testCatalog, true);
});
