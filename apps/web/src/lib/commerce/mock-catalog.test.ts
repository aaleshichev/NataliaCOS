import assert from "node:assert/strict";
import test from "node:test";

import { getMockCommerceCatalog } from "./mock-catalog.ts";
import { sumCommerceMoney } from "./money.ts";
import { MockCommerceStoreAdapter } from "./store-adapter.ts";

test("every preview product and category is explicitly TEST and bilingual", () => {
  const catalog = getMockCommerceCatalog();

  assert.equal(catalog.testCatalog, true);
  assert.ok(catalog.products.length >= 6);
  for (const product of catalog.products) {
    assert.equal(product.metadata.testCatalog, true);
    assert.ok(product.metadata.localizedTitle.he);
    assert.ok(product.metadata.localizedTitle.ru);
    assert.equal(product.visuals.length, 3);
  }

  for (const category of catalog.categories) {
    const choices = category.productHandles
      .map((handle) => catalog.products.find((product) => product.handle === handle))
      .filter((product) => product?.metadata.natalyaChoice);
    assert.ok(choices.length <= 2, `${category.axis}/${category.slug} has too many badges`);
  }
});

test("bundle comparison is derived from current component prices", () => {
  const catalog = getMockCommerceCatalog();
  const bundle = catalog.products.find((product) => product.metadata.productKind === "bundle");
  assert.ok(bundle?.metadata.bundleComponents);

  const componentTotal = sumCommerceMoney(
    bundle.metadata.bundleComponents.map(({ handle, quantity }) => {
      const component = catalog.products.find((product) => product.handle === handle);
      assert.ok(component);
      return { ...component.price, amount: component.price.amount * quantity };
    }),
  );

  assert.equal(componentTotal.amount, 557);
  assert.equal(componentTotal.amount - bundle.price.amount, 58);
});

test("mock checkout validates live fixture lines and never charges a card", async () => {
  const adapter = new MockCommerceStoreAdapter();
  const order = await adapter.submitOrder({
    locale: "ru",
    acceptedStoreTerms: true,
    customer: {
      firstName: "Test",
      lastName: "Customer",
      email: "test@example.com",
      phone: "+972500000000",
      address1: "Test address",
      city: "Haifa",
      postalCode: "0000000",
    },
    items: [{ variantId: "variant_test_spf_fluid", quantity: 2 }],
  });

  assert.equal(order.mode, "test");
  assert.equal(order.total.amount, 298);
  assert.match(order.displayId, /^TEST-/);
});
