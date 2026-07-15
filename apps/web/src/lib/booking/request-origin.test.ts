import assert from "node:assert/strict";
import test from "node:test";

import { hasTrustedRequestOrigin } from "./request-origin.ts";

test("accepts same-origin requests and server calls without an Origin header", () => {
  assert.equal(
    hasTrustedRequestOrigin(
      new Request("https://natalya.example/api/booking", {
        headers: { host: "natalya.example", origin: "https://natalya.example" },
      }),
    ),
    true,
  );
  assert.equal(
    hasTrustedRequestOrigin(
      new Request("https://natalya.example/api/booking", {
        headers: { host: "natalya.example" },
      }),
    ),
    true,
  );
});

test("rejects cross-origin, cross-scheme, and cross-site browser requests", () => {
  assert.equal(
    hasTrustedRequestOrigin(
      new Request("https://natalya.example/api/booking", {
        headers: { host: "natalya.example", origin: "https://evil.example" },
      }),
    ),
    false,
  );
  assert.equal(
    hasTrustedRequestOrigin(
      new Request("https://natalya.example/api/booking", {
        headers: { host: "natalya.example", origin: "http://natalya.example" },
      }),
    ),
    false,
  );
  assert.equal(
    hasTrustedRequestOrigin(
      new Request("https://natalya.example/api/booking", {
        headers: {
          host: "natalya.example",
          origin: "https://natalya.example",
          "sec-fetch-site": "cross-site",
        },
      }),
    ),
    false,
  );
});
