import assert from "node:assert/strict";
import test from "node:test";

import { buildCandidateSlots } from "./availability.ts";
import { bookingRules } from "./config.ts";

const hourMilliseconds = 60 * 60 * 1000;
const dayMilliseconds = 24 * hourMilliseconds;

function slotsAt(now: Date) {
  return buildCandidateSlots({
    date: "2026-07-20",
    locale: "ru",
    now,
    serviceId: "acne",
  });
}

test("candidate slots enforce the configured minimum and maximum booking horizons", () => {
  const baseline = slotsAt(new Date("2026-07-19T00:00:00.000Z"));
  const firstSlot = baseline[0];

  assert.ok(firstSlot, "Expected a working-day slot for the horizon fixture.");
  const firstStart = new Date(firstSlot.start).getTime();
  const minimumNotice = bookingRules.minNoticeHours * hourMilliseconds;
  const maximumAdvance = bookingRules.maxAdvanceDays * dayMilliseconds;

  assert.equal(
    slotsAt(new Date(firstStart - minimumNotice)).some((slot) => slot.start === firstSlot.start),
    true,
  );
  assert.equal(
    slotsAt(new Date(firstStart - minimumNotice + 1)).some(
      (slot) => slot.start === firstSlot.start,
    ),
    false,
  );
  assert.equal(
    slotsAt(new Date(firstStart - maximumAdvance)).some((slot) => slot.start === firstSlot.start),
    true,
  );
  assert.deepEqual(slotsAt(new Date(firstStart - maximumAdvance - 1)), []);
});
