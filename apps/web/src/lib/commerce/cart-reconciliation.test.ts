import assert from "node:assert/strict";
import test from "node:test";

import { cartLinesMatch, reconcileCartLines } from "./cart-reconciliation.ts";

const validVariants = [
  { handle: "serum", variantId: "variant_serum" },
  { handle: "gift-card", variantId: "variant_gift_300" },
] as const;

test("stale and handle-mismatched cart lines are removed at the catalog boundary", () => {
  const reconciled = reconcileCartLines(
    [
      { handle: "serum", quantity: 2, variantId: "variant_serum" },
      { handle: "retired", quantity: 1, variantId: "variant_retired" },
      { handle: "forged", quantity: 1, variantId: "variant_gift_300" },
    ],
    validVariants,
  );

  assert.deepEqual(reconciled, [{ handle: "serum", quantity: 2, variantId: "variant_serum" }]);
});

test("current gift-card amount variants remain valid", () => {
  const lines = [{ handle: "gift-card", quantity: 1, variantId: "variant_gift_300" }];

  assert.equal(cartLinesMatch(reconcileCartLines(lines, validVariants), lines), true);
  assert.equal(cartLinesMatch([], lines), false);
});
