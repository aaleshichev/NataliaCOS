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
  assert.deepEqual(
    parseCommerceConfig({ ...common, NODE_ENV: "production", CONTEXT: "production" }),
    {
      enabled: false,
      reason: "mock-forbidden",
    },
  );
});

test("only credential-free http(s) origins enable the Medusa adapter", () => {
  const key = "pk_live_placeholder";
  assert.deepEqual(
    parseCommerceConfig({
      NODE_ENV: "production",
      NEXT_PUBLIC_COMMERCE_URL: "https://commerce.example.com",
      NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY: key,
    }),
    {
      enabled: true,
      mode: "medusa",
      backendUrl: "https://commerce.example.com",
      publishableKey: key,
    },
  );
  assert.equal(
    parseCommerceConfig({
      NEXT_PUBLIC_COMMERCE_URL: "https://user:password@commerce.example.com/path",
      NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY: key,
    }).enabled,
    false,
  );
});
