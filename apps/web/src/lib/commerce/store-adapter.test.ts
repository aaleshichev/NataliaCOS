import assert from "node:assert/strict";
import test from "node:test";

import { getMockCommerceCatalog } from "./mock-catalog.ts";
import { MedusaCommerceStoreAdapter, type MedusaFetch } from "./store-adapter.ts";
import type { SubmitOrderInput } from "./types.ts";

type RecordedCall = { init: RequestInit; url: URL };

function json(value: unknown) {
  return new Response(JSON.stringify(value), {
    headers: { "content-type": "application/json" },
    status: 200,
  });
}

const policy = {
  delivery: { he: "Verified delivery", ru: "Verified delivery" },
  freeShippingThreshold: { amount: 500, currencyCode: "ils" as const },
  returns: { he: "Verified returns", ru: "Verified returns" },
  testOnly: false,
};
const config = {
  backendUrl: "https://commerce.natalya.example",
  policy,
  publishableKey: "pk_live",
};
const mockCatalog = getMockCommerceCatalog();
const sourceProduct = mockCatalog.products[0]!;
const sourceGift = mockCatalog.products.find(
  (product) => product.metadata.productKind === "gift-card",
)!;
assert.ok(sourceProduct?.enrichment);
assert.ok(sourceGift?.enrichment);

function liveProductRow(variantId = "variant_contract", product = sourceProduct) {
  return {
    handle: product.handle,
    id: `medusa-${product.id}`,
    images: [1, 2, 3].map((index) => ({
      url: `https://images.example/${product.handle}-${index}.jpg`,
    })),
    metadata: { ...product.metadata, testCatalog: false },
    variants: [
      {
        allow_backorder: false,
        calculated_price: { calculated_amount: product.price.amount, currency_code: "ils" },
        id: variantId,
        inventory_quantity: 4,
        manage_inventory: true,
        title: "Default",
      },
    ],
  };
}

function liveEnrichment(product = sourceProduct) {
  return async () => ({
    [product.handle]: { ...product.enrichment!, source: "sanity" as const },
  });
}

function orderInput(variantId: string): SubmitOrderInput {
  return {
    acceptedStoreTerms: true,
    customer: {
      address1: "1 Test Street",
      city: "Haifa",
      email: "test@example.com",
      firstName: "Test",
      lastName: "Customer",
      phone: "+972500000000",
      postalCode: "31000",
    },
    items: [{ quantity: 1, variantId }],
    locale: "ru" as const,
  };
}

test("catalog request includes region, calculated prices, inventory, credentials, and key", async () => {
  const calls: RecordedCall[] = [];
  const fetcher: MedusaFetch = async (input, init = {}) => {
    const url = new URL(input);
    calls.push({ init, url });
    if (url.pathname === "/store/regions") {
      return json({
        regions: [{ countries: [{ iso_2: "il" }], currency_code: "ils", id: "reg_il" }],
      });
    }
    return json({
      products: [
        {
          handle: sourceProduct.handle,
          id: "prod_contract",
          images: [],
          metadata: sourceProduct.metadata,
          variants: [
            {
              allow_backorder: false,
              calculated_price: { calculated_amount: 289, currency_code: "ils" },
              id: "variant_contract",
              inventory_quantity: 4,
              manage_inventory: true,
              title: "Default",
            },
          ],
        },
      ],
    });
  };
  const adapter = new MedusaCommerceStoreAdapter(config, fetcher, async () => ({
    [sourceProduct.handle]: { ...sourceProduct.enrichment!, source: "sanity" },
  }));

  const catalog = await adapter.getCatalog("he");
  assert.equal(catalog.products.length, 1);
  assert.equal(calls.length, 2);
  assert.equal(calls[1]?.url.searchParams.get("region_id"), "reg_il");
  assert.match(calls[1]?.url.searchParams.get("fields") ?? "", /variants\.calculated_price/);
  assert.match(calls[1]?.url.searchParams.get("fields") ?? "", /inventory_quantity/);
  for (const call of calls) {
    assert.equal(call.init.credentials, "include");
    assert.equal(new Headers(call.init.headers).get("x-publishable-api-key"), "pk_live");
  }
});

test("real checkout follows the Medusa v2 manual-provider contract", async () => {
  const calls: RecordedCall[] = [];
  const fetcher: MedusaFetch = async (input, init = {}) => {
    const url = new URL(input);
    calls.push({ init, url });
    const path = url.pathname;
    if (path === "/store/regions")
      return json({
        regions: [{ countries: [{ iso_2: "il" }], currency_code: "ils", id: "reg_il" }],
      });
    if (path === "/store/products") return json({ products: [liveProductRow()] });
    if (path === "/store/carts" && init.method === "POST") return json({ cart: { id: "cart_1" } });
    if (path.endsWith("/line-items")) return json({ cart: { id: "cart_1" } });
    if (path === "/store/carts/cart_1") return json({ cart: { id: "cart_1" } });
    if (path === "/store/shipping-options")
      return json({ shipping_options: [{ id: "so_default" }] });
    if (path.endsWith("/shipping-methods")) return json({ cart: { id: "cart_1" } });
    if (path === "/store/payment-providers")
      return json({ payment_providers: [{ id: "pp_system_default" }] });
    if (path === "/store/payment-collections")
      return json({ payment_collection: { id: "pay_col_1" } });
    if (path.endsWith("/payment-sessions"))
      return json({ payment_collection: { id: "pay_col_1" } });
    if (path.endsWith("/complete"))
      return json({
        type: "order",
        order: { currency_code: "ils", display_id: 42, id: "order_1", total: 309 },
      });
    return new Response(null, { status: 404 });
  };
  const adapter = new MedusaCommerceStoreAdapter(config, fetcher, liveEnrichment());
  const order = await adapter.submitOrder({
    acceptedStoreTerms: true,
    customer: {
      address1: "1 Test Street",
      city: "Haifa",
      email: "test@example.com",
      firstName: "Test",
      lastName: "Customer",
      phone: "+972500000000",
      postalCode: "31000",
    },
    items: [{ quantity: 2, variantId: "variant_contract" }],
    locale: "ru",
  });

  assert.deepEqual(order, {
    displayId: "42",
    id: "order_1",
    mode: "medusa",
    total: { amount: 309, currencyCode: "ils" },
  });
  assert.deepEqual(
    calls.map((call) => `${call.init.method ?? "GET"} ${call.url.pathname}`),
    [
      "GET /store/regions",
      "GET /store/products",
      "GET /store/regions",
      "POST /store/carts",
      "POST /store/carts/cart_1/line-items",
      "POST /store/carts/cart_1",
      "GET /store/shipping-options",
      "POST /store/carts/cart_1/shipping-methods",
      "GET /store/payment-providers",
      "POST /store/payment-collections",
      "POST /store/payment-collections/pay_col_1/payment-sessions",
      "POST /store/carts/cart_1/complete",
    ],
  );
  const lineItemCall = calls.find((call) => call.url.pathname.endsWith("/line-items"));
  const cartCreateCall = calls.find(
    (call) => call.url.pathname === "/store/carts" && call.init.method === "POST",
  );
  const paymentCollectionCall = calls.find(
    (call) => call.url.pathname === "/store/payment-collections",
  );
  const paymentSessionCall = calls.find((call) => call.url.pathname.endsWith("/payment-sessions"));
  assert.deepEqual(JSON.parse(String(lineItemCall?.init.body)), {
    quantity: 2,
    variant_id: "variant_contract",
  });
  assert.deepEqual(JSON.parse(String(cartCreateCall?.init.body)), {
    email: "test@example.com",
    region_id: "reg_il",
  });
  assert.deepEqual(JSON.parse(String(paymentCollectionCall?.init.body)), { cart_id: "cart_1" });
  assert.deepEqual(JSON.parse(String(paymentSessionCall?.init.body)), {
    provider_id: "pp_system_default",
  });
  assert.ok(calls.every((call) => call.init.credentials === "include"));
});

test("real checkout fails closed when no unambiguous shipping default exists", async () => {
  const fetcher: MedusaFetch = async (input, init = {}) => {
    const path = new URL(input).pathname;
    if (path === "/store/regions")
      return json({
        regions: [{ countries: [{ iso_2: "il" }], currency_code: "ils", id: "reg_il" }],
      });
    if (path === "/store/products") return json({ products: [liveProductRow("variant_1")] });
    if (path === "/store/carts" && init.method === "POST") return json({ cart: { id: "cart_1" } });
    if (path.includes("line-items") || path === "/store/carts/cart_1")
      return json({ cart: { id: "cart_1" } });
    if (path === "/store/shipping-options")
      return json({ shipping_options: [{ id: "so_1" }, { id: "so_2" }] });
    return new Response(null, { status: 500 });
  };
  const adapter = new MedusaCommerceStoreAdapter(config, fetcher, liveEnrichment());
  await assert.rejects(
    adapter.submitOrder({
      acceptedStoreTerms: true,
      customer: {
        address1: "A",
        city: "B",
        email: "a@b.co",
        firstName: "A",
        lastName: "B",
        phone: "+972500000000",
        postalCode: "1",
      },
      items: [{ quantity: 1, variantId: "variant_1" }],
      locale: "he",
    }),
    /default shipping option/,
  );
});

test("live catalog publication requires a verified bilingual policy", async () => {
  const fetcher: MedusaFetch = async (input) => {
    const path = new URL(input).pathname;
    if (path === "/store/regions") {
      return json({
        regions: [{ countries: [{ iso_2: "il" }], currency_code: "ils", id: "reg_il" }],
      });
    }
    if (path === "/store/products") return json({ products: [liveProductRow()] });
    return new Response(null, { status: 404 });
  };
  const adapter = new MedusaCommerceStoreAdapter(
    { backendUrl: config.backendUrl, publishableKey: config.publishableKey },
    fetcher,
    liveEnrichment(),
  );

  await assert.rejects(adapter.getCatalog("he"), /verified bilingual commerce policy/);
});

test("real checkout rejects unknown and non-curated variants before cart creation", async (t) => {
  for (const scenario of [
    { enrichment: liveEnrichment(), name: "unknown", variantId: "variant_unknown" },
    {
      enrichment: async () => ({}),
      name: "missing Sanity enrichment",
      variantId: "variant_contract",
    },
  ]) {
    await t.test(scenario.name, async () => {
      const calls: RecordedCall[] = [];
      const fetcher: MedusaFetch = async (input, init = {}) => {
        const url = new URL(input);
        calls.push({ init, url });
        if (url.pathname === "/store/regions") {
          return json({
            regions: [{ countries: [{ iso_2: "il" }], currency_code: "ils", id: "reg_il" }],
          });
        }
        if (url.pathname === "/store/products") {
          return json({ products: [liveProductRow()] });
        }
        return new Response(null, { status: 500 });
      };
      const adapter = new MedusaCommerceStoreAdapter(config, fetcher, scenario.enrichment);

      await assert.rejects(
        adapter.submitOrder(orderInput(scenario.variantId)),
        /published curated catalog/,
      );
      assert.equal(
        calls.some((call) => call.init.method === "POST"),
        false,
      );
    });
  }
});

test("real checkout rejects a gift variant without personalization before cart creation", async () => {
  const calls: RecordedCall[] = [];
  const fetcher: MedusaFetch = async (input, init = {}) => {
    const url = new URL(input);
    calls.push({ init, url });
    if (url.pathname === "/store/regions") {
      return json({
        regions: [{ countries: [{ iso_2: "il" }], currency_code: "ils", id: "reg_il" }],
      });
    }
    if (url.pathname === "/store/products") {
      return json({ products: [liveProductRow("variant_gift", sourceGift)] });
    }
    return new Response(null, { status: 500 });
  };
  const adapter = new MedusaCommerceStoreAdapter(config, fetcher, liveEnrichment(sourceGift));

  await assert.rejects(
    adapter.submitOrder(orderInput("variant_gift")),
    /published curated catalog|gift-card issuance/,
  );
  assert.equal(
    calls.some((call) => call.init.method === "POST"),
    false,
  );
});

test("real checkout rejects gift issuance before any Store API request", async () => {
  let called = false;
  const adapter = new MedusaCommerceStoreAdapter(config, async () => {
    called = true;
    return new Response(null, { status: 500 });
  });

  await assert.rejects(
    adapter.submitOrder({
      acceptedStoreTerms: true,
      customer: {
        address1: "1 Test Street",
        city: "Haifa",
        email: "test@example.com",
        firstName: "Test",
        lastName: "Customer",
        phone: "+972500000000",
        postalCode: "31000",
      },
      giftPersonalizations: [
        {
          electronicDelivery: true,
          language: "ru",
          message: "Поздравляю!",
          recipientEmail: "recipient@example.com",
          recipientName: "Recipient",
          variantId: "variant_gift",
        },
      ],
      items: [{ quantity: 1, variantId: "variant_gift" }],
      locale: "ru",
    }),
    /gift-card issuance is disabled/,
  );
  assert.equal(called, false);
});
