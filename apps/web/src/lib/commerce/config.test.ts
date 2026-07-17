import assert from "node:assert/strict";
import test from "node:test";

import {
  parseCommerceConfig,
  STAGE2_MOCK_COMMERCE_URL,
  STAGE2_MOCK_PUBLISHABLE_KEY,
} from "./config.ts";

test("commerce is fail-closed without the complete public pair", () => {
  assert.deepEqual(parseCommerceConfig({ NODE_ENV: "production" }), {
    enabled: false,
    reason: "missing",
  });
  assert.deepEqual(
    parseCommerceConfig({
      NODE_ENV: "production",
      NEXT_PUBLIC_COMMERCE_URL: "https://commerce.example.com",
    }),
    { enabled: false, reason: "incomplete" },
  );
});

test("mock catalog is accepted only in development/test or deploy previews", () => {
  const common = {
    NEXT_PUBLIC_COMMERCE_URL: STAGE2_MOCK_COMMERCE_URL,
    NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY: STAGE2_MOCK_PUBLISHABLE_KEY,
  };

  assert.equal(parseCommerceConfig({ ...common, NODE_ENV: "development" }).enabled, true);
  assert.equal(
    parseCommerceConfig({ ...common, NODE_ENV: "production", CONTEXT: "deploy-preview" }).enabled,
    true,
  );
  assert.equal(
    parseCommerceConfig({
      NODE_ENV: "production",
      NATALYA_BUILD_CONTEXT: "deploy-preview",
      NATALYA_COMMERCE_BUILD_MODE: "test",
    }).enabled,
    true,
  );
  assert.deepEqual(
    parseCommerceConfig({ ...common, NODE_ENV: "production", CONTEXT: "production" }),
    {
      enabled: false,
      reason: "mock-forbidden",
    },
  );
  assert.deepEqual(
    parseCommerceConfig({
      NODE_ENV: "production",
      NATALYA_BUILD_CONTEXT: "production",
      NATALYA_COMMERCE_BUILD_MODE: "test",
    }),
    {
      enabled: false,
      reason: "mock-forbidden",
    },
  );
  assert.deepEqual(
    parseCommerceConfig({
      NODE_ENV: "production",
      NATALYA_BUILD_CONTEXT: "branch-deploy",
      NATALYA_COMMERCE_BUILD_MODE: "test",
    }),
    {
      enabled: false,
      reason: "mock-forbidden",
    },
  );
});

test("production Medusa requires HTTPS, owner approval, and a complete bilingual policy", () => {
  const key = "pk_live_placeholder";
  const live = {
    NODE_ENV: "production",
    NEXT_PUBLIC_COMMERCE_URL: "https://commerce.example.com",
    NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY: key,
  };
  assert.deepEqual(parseCommerceConfig(live), {
    enabled: false,
    reason: "live-unapproved",
  });
  assert.deepEqual(parseCommerceConfig({ ...live, NODE_ENV: undefined }), {
    enabled: false,
    reason: "live-unapproved",
  });
  assert.deepEqual(parseCommerceConfig({ ...live, NATALYA_COMMERCE_LIVE_APPROVED: "true" }), {
    enabled: false,
    reason: "policy-incomplete",
  });
  const approved = {
    ...live,
    COMMERCE_DELIVERY_HE: "משלוח מאומת",
    COMMERCE_DELIVERY_RU: "Проверенная доставка",
    COMMERCE_FREE_SHIPPING_THRESHOLD_ILS: "500",
    COMMERCE_RETURNS_HE: "החזרה מאומתת",
    COMMERCE_RETURNS_RU: "Проверенный возврат",
    NATALYA_COMMERCE_LIVE_APPROVED: "true",
  };
  assert.deepEqual(parseCommerceConfig(approved), {
    enabled: true,
    mode: "medusa",
    backendUrl: "https://commerce.example.com",
    policy: {
      delivery: { he: "משלוח מאומת", ru: "Проверенная доставка" },
      freeShippingThreshold: { amount: 500, currencyCode: "ils" },
      returns: { he: "החזרה מאומתת", ru: "Проверенный возврат" },
      testOnly: false,
    },
    publishableKey: key,
  });
  assert.deepEqual(
    parseCommerceConfig({
      ...approved,
      NEXT_PUBLIC_COMMERCE_URL: "http://commerce.example.com",
    }),
    { enabled: false, reason: "insecure-url" },
  );
  assert.equal(
    parseCommerceConfig({
      NODE_ENV: "development",
      NEXT_PUBLIC_COMMERCE_URL: "http://localhost:9000",
      NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY: key,
    }).enabled,
    true,
  );
  assert.equal(
    parseCommerceConfig({
      NEXT_PUBLIC_COMMERCE_URL: "https://user:password@commerce.example.com/path",
      NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY: key,
    }).enabled,
    false,
  );
});
