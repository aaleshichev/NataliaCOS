import type { BookingServiceId } from "@/lib/booking/types";

export const BOOKING_TIME_ZONE = "Asia/Jerusalem";

export type BookingServiceRule = {
  durationMinutes: number;
};

type WorkingWindow = {
  close: string;
  open: string;
};

/**
 * Provisional durations used by the mock provider. Natalya must confirm them before Google mode
 * is enabled; keeping them in one config avoids scattering clinical scheduling assumptions.
 */
export const bookingServiceRules = {
  acne: { durationMinutes: 75 },
  pigmentation: { durationMinutes: 75 },
  longevity: { durationMinutes: 90 },
  laser: { durationMinutes: 60 },
  "laser-hair-removal": { durationMinutes: 60 },
} as const satisfies Record<BookingServiceId, BookingServiceRule>;

const bufferMinutes = 15;
const longestServiceMinutes = Math.max(
  ...Object.values(bookingServiceRules).map((rule) => rule.durationMinutes),
);

export const bookingRules = {
  bufferMinutes,
  maxAdvanceDays: 60,
  minNoticeHours: 12,
  // A shared grid means two services can never expose overlapping start times; equal starts share
  // one deterministic Google event ID. Deriving it keeps that invariant when durations change.
  slotStepMinutes: longestServiceMinutes + bufferMinutes,
  workingHours: {
    0: [{ open: "09:00", close: "18:00" }],
    1: [{ open: "09:00", close: "18:00" }],
    2: [{ open: "09:00", close: "18:00" }],
    3: [{ open: "09:00", close: "18:00" }],
    4: [{ open: "09:00", close: "18:00" }],
    5: [{ open: "09:00", close: "13:00" }],
    6: [],
  } satisfies Record<number, WorkingWindow[]>,
} as const;

export function getBookingServiceRule(serviceId: BookingServiceId): BookingServiceRule {
  return bookingServiceRules[serviceId];
}
