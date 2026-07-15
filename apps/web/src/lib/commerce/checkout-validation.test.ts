import assert from "node:assert/strict";
import test from "node:test";

import { validateSubmitOrderInput } from "./checkout-validation.ts";

const valid = {
  acceptedStoreTerms: true,
  customer: {
    address1: "A",
    city: "Haifa",
    email: "a@example.com",
    firstName: "A",
    lastName: "B",
    phone: "+972543500500",
    postalCode: "31000",
  },
  items: [{ quantity: 1, variantId: "variant_1" }],
  locale: "he",
};

test("accepts a bounded checkout payload", () => {
  assert.equal(validateSubmitOrderInput(valid).ok, true);
});

test("rejects missing consent and oversized line collections", () => {
  assert.equal(validateSubmitOrderInput({ ...valid, acceptedStoreTerms: false }).ok, false);
  assert.equal(
    validateSubmitOrderInput({ ...valid, items: Array.from({ length: 51 }, () => valid.items[0]) })
      .ok,
    false,
  );
});

test("accepts bounded e-delivery personalization and rejects arbitrary or orphaned gift data", () => {
  const gift = {
    electronicDelivery: true,
    language: "ru",
    message: "Поздравляю!",
    recipientEmail: "recipient@example.com",
    recipientName: "Recipient",
    variantId: "variant_1",
  };
  assert.equal(validateSubmitOrderInput({ ...valid, giftPersonalizations: [gift] }).ok, true);
  assert.equal(
    validateSubmitOrderInput({
      ...valid,
      giftPersonalizations: [{ ...gift, electronicDelivery: false }],
    }).ok,
    false,
  );
  assert.equal(
    validateSubmitOrderInput({
      ...valid,
      giftPersonalizations: [{ ...gift, variantId: "not-in-cart" }],
    }).ok,
    false,
  );
});
