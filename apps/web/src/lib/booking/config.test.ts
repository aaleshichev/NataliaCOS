import assert from "node:assert/strict";
import test from "node:test";

import { bookingRules, bookingServiceRules } from "./config.ts";
import { bookingServiceIds, isBookingServiceId } from "./types.ts";

test("the shared slot grid cannot expose overlapping service starts", () => {
  const longestServiceMinutes = Math.max(
    ...Object.values(bookingServiceRules).map((rule) => rule.durationMinutes),
  );

  assert.equal(bookingRules.slotStepMinutes, longestServiceMinutes + bookingRules.bufferMinutes);
});

test("laser hair removal is available through the typed booking boundary", () => {
  assert.equal(bookingServiceIds.includes("laser-hair-removal"), true);
  assert.equal(isBookingServiceId("laser-hair-removal"), true);
  assert.equal(bookingServiceRules["laser-hair-removal"].durationMinutes, 60);
});
