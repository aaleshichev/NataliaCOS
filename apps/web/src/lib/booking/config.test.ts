import assert from "node:assert/strict";
import test from "node:test";

import { bookingRules, bookingServiceRules } from "./config.ts";

test("the shared slot grid cannot expose overlapping service starts", () => {
  const longestServiceMinutes = Math.max(
    ...Object.values(bookingServiceRules).map((rule) => rule.durationMinutes),
  );

  assert.equal(bookingRules.slotStepMinutes, longestServiceMinutes + bookingRules.bufferMinutes);
});
