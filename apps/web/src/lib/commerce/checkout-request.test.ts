import assert from "node:assert/strict";
import test from "node:test";

import { parseCommerceConfig } from "./config.ts";
import { inspectCheckoutRequest } from "./checkout-request.ts";
import { validateSubmitOrderInput } from "./checkout-validation.ts";

test("checkout request boundary rejects cross-origin and non-JSON browser posts", () => {
  assert.deepEqual(
    inspectCheckoutRequest(
      new Request("https://natalya.example/api/commerce/checkout", {
        headers: {
          "content-type": "application/json",
          host: "natalya.example",
          origin: "https://evil.example",
        },
        method: "POST",
      }),
    ),
    { error: "origin_mismatch", status: 403 },
  );
  assert.deepEqual(
    inspectCheckoutRequest(
      new Request("https://natalya.example/api/commerce/checkout", {
        headers: {
          "content-type": "text/plain",
          host: "natalya.example",
          origin: "https://natalya.example",
        },
        method: "POST",
      }),
    ),
    { error: "unsupported_media_type", status: 415 },
  );
});

test("checkout request boundary admits same-origin JSON then rejects invalid payloads", () => {
  assert.equal(
    inspectCheckoutRequest(
      new Request("https://natalya.example/api/commerce/checkout", {
        headers: {
          "content-type": "application/json; charset=utf-8",
          host: "natalya.example",
          origin: "https://natalya.example",
        },
        method: "POST",
      }),
    ),
    null,
  );
  assert.deepEqual(validateSubmitOrderInput({ acceptedStoreTerms: false }), {
    ok: false,
    reason: "invalid",
  });
});

test("checkout remains disabled when the public commerce pair is absent", () => {
  assert.deepEqual(parseCommerceConfig({ NODE_ENV: "production" }), {
    enabled: false,
    reason: "missing",
  });
});
