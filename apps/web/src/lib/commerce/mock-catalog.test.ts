import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { getMockCommerceCatalog } from "./mock-catalog.ts";
import { productsForCategory } from "./catalog.ts";
import { sumCommerceMoney } from "./money.ts";
import { MockCommerceStoreAdapter } from "./store-adapter.ts";

const giftCardFixture = JSON.parse(
  readFileSync(
    new URL(
      "../../../../../commerce/contracts/test-catalog-gift-card.fixture.json",
      import.meta.url,
    ),
    "utf8",
  ),
) as {
  metadata: {
    schemaVersion: 1;
    testCatalog: true;
    brand: "mesoestetic";
    skinConcernTags: readonly [];
    skinTypeTags: readonly ["all-skin-types"];
    natalyaChoice: false;
    productKind: "gift-card";
  };
  variants: readonly {
    variantId: string;
    sku: string;
    title: { he: string; ru: string };
    price: { currencyCode: "ils"; amount: number };
  }[];
};

test("every preview product and category is explicitly TEST and bilingual", () => {
  const catalog = getMockCommerceCatalog();

  assert.equal(catalog.testCatalog, true);
  assert.equal(catalog.policy?.testOnly, true);
  assert.deepEqual(catalog.policy?.freeShippingThreshold, {
    amount: 350,
    currencyCode: "ils",
  });
  assert.match(catalog.policy?.delivery.he ?? "", /₪35/);
  assert.match(catalog.policy?.delivery.ru ?? "", /₪35/);
  assert.match(catalog.policy?.returns.he ?? "", /5%.*₪100/);
  assert.match(catalog.policy?.returns.ru ?? "", /5%.*₪100/);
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

test("skin-type filtering and gift-card amount variants use the typed catalog contract", () => {
  const catalog = getMockCommerceCatalog();
  const category = catalog.categories.find(
    (candidate) => candidate.axis === "brand" && candidate.slug === "korean-cosmetics",
  );
  assert.ok(category);
  const sensitive = productsForCategory(catalog, category, { skinType: "sensitive" });
  assert.ok(sensitive.length > 0);
  assert.ok(
    sensitive.every(
      (product) =>
        product.metadata.skinTypeTags.includes("sensitive") ||
        product.metadata.skinTypeTags.includes("all-skin-types"),
    ),
  );

  const giftCard = catalog.products.find((product) => product.metadata.productKind === "gift-card");
  assert.ok(giftCard);
  const universalMatchesSpecific = productsForCategory(
    catalog,
    {
      axis: "brand",
      intro: { he: "TEST", ru: "TEST" },
      productHandles: [giftCard.handle],
      slug: "universal-contract",
      title: { he: "TEST", ru: "TEST" },
    },
    { skinType: "sensitive" },
  );
  assert.equal(universalMatchesSpecific[0]?.handle, giftCard.handle);
  assert.deepEqual(
    {
      metadata: {
        schemaVersion: giftCard.metadata.schemaVersion,
        testCatalog: giftCard.metadata.testCatalog,
        brand: giftCard.metadata.brand,
        skinConcernTags: giftCard.metadata.skinConcernTags,
        skinTypeTags: giftCard.metadata.skinTypeTags,
        natalyaChoice: giftCard.metadata.natalyaChoice,
        productKind: giftCard.metadata.productKind,
      },
      variants: giftCard.purchaseOptions?.map((option) => ({
        variantId: option.variantId,
        sku: `TEST-GIFT-CARD-${option.price.amount}`,
        title: option.label,
        price: option.price,
      })),
    },
    giftCardFixture,
  );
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

test("mock checkout resolves a selected gift-card amount with volatile e-delivery personalization", async () => {
  const adapter = new MockCommerceStoreAdapter();
  const order = await adapter.submitOrder({
    acceptedStoreTerms: true,
    customer: {
      address1: "Test address",
      city: "Haifa",
      email: "test@example.com",
      firstName: "Test",
      lastName: "Customer",
      phone: "+972500000000",
      postalCode: "0000000",
    },
    items: [{ quantity: 1, variantId: "variant_test_gift_card_500" }],
    giftPersonalizations: [
      {
        electronicDelivery: true,
        language: "he",
        message: "מזל טוב",
        recipientEmail: "recipient@example.com",
        recipientName: "Recipient",
        variantId: "variant_test_gift_card_500",
      },
    ],
    locale: "he",
  });

  assert.equal(order.total.amount, 500);
});

test("mock checkout rejects a gift-card line after volatile personalization is lost", async () => {
  const adapter = new MockCommerceStoreAdapter();
  await assert.rejects(
    adapter.submitOrder({
      acceptedStoreTerms: true,
      customer: {
        address1: "Test address",
        city: "Haifa",
        email: "test@example.com",
        firstName: "Test",
        lastName: "Customer",
        phone: "+972500000000",
        postalCode: "0000000",
      },
      items: [{ quantity: 1, variantId: "variant_test_gift_card_500" }],
      locale: "ru",
    }),
    /volatile electronic recipient/,
  );
});
