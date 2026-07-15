import assert from "node:assert/strict";
import test from "node:test";

import { getBookingFingerprint } from "./booking-fingerprint.ts";

const booking = {
  bookingKey: "550e8400-e29b-41d4-a716-446655440000",
  customer: { name: "Test Client", phone: "+972501234567" },
  locale: "ru" as const,
  serviceId: "acne" as const,
  serviceName: "Acne consultation",
  start: "2026-07-20T06:00:00.000Z",
};

test("the idempotency fingerprint binds the key to the complete booking request", () => {
  const fingerprint = getBookingFingerprint(booking);

  assert.equal(getBookingFingerprint({ ...booking }), fingerprint);
  assert.notEqual(getBookingFingerprint({ ...booking, serviceId: "pigmentation" }), fingerprint);
  assert.notEqual(
    getBookingFingerprint({
      ...booking,
      customer: { ...booking.customer, phone: "+972509999999" },
    }),
    fingerprint,
  );
});
