import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";

import { SlotUnavailableError } from "./errors.ts";
import { MockCalendarProvider } from "./mock-provider.ts";
import { addCalendarDays, getBookingDateBounds } from "./time-zone.ts";

async function findAvailableSlot(provider: MockCalendarProvider) {
  const { minimumDate } = getBookingDateBounds();

  for (let offset = 0; offset < 14; offset += 1) {
    const date = addCalendarDays(minimumDate, offset);
    const slot = (
      await provider.getAvailableSlots({ date, locale: "ru", serviceId: "acne" })
    )[0];
    if (slot) return slot;
  }

  throw new Error("Expected an available mock slot within two weeks.");
}

test("mock booking is idempotent for one request and rejects a competing request", async () => {
  const provider = new MockCalendarProvider();
  const slot = await findAvailableSlot(provider);
  const booking = {
    bookingKey: randomUUID(),
    customer: { name: "Test Client", phone: "+972501234567" },
    locale: "ru" as const,
    serviceId: "acne" as const,
    serviceName: "Acne consultation",
    start: slot.start,
  };

  const first = await provider.createBooking(booking);
  const repeated = await provider.createBooking(booking);

  assert.equal(repeated.id, first.id);
  assert.equal(repeated.start, first.start);
  await assert.rejects(
    provider.createBooking({
      ...booking,
      bookingKey: randomUUID(),
      customer: { ...booking.customer, phone: "+972509999999" },
    }),
    SlotUnavailableError,
  );
});
