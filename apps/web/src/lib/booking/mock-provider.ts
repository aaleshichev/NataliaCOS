import { randomUUID } from "node:crypto";

import { buildCandidateSlots, getBookingDateFromInstant, removeBusySlots } from "./availability";
import { getBookingFingerprint } from "./booking-fingerprint";
import { SlotUnavailableError } from "./errors";
import { withSlotLock } from "./slot-lock";
import { zonedDateTimeToUtc } from "./time-zone";
import type {
  BookingConfirmation,
  BookingSlot,
  CalendarProvider,
  CreateBookingInput,
} from "./types";

type MockBooking = {
  bookingFingerprint: string;
  end: Date;
  id: string;
  start: Date;
};

const globalBookingState = globalThis as typeof globalThis & {
  __natalyaMockBookings?: Map<string, MockBooking>;
};

const mockBookings =
  globalBookingState.__natalyaMockBookings ??
  (globalBookingState.__natalyaMockBookings = new Map<string, MockBooking>());

function getSeededBusyRanges(date: string) {
  return [
    {
      end: zonedDateTimeToUtc(date, "12:00"),
      start: zonedDateTimeToUtc(date, "11:00"),
    },
    {
      end: zonedDateTimeToUtc(date, "16:00"),
      start: zonedDateTimeToUtc(date, "15:00"),
    },
  ];
}

function getBookedRanges(date: string) {
  return [...mockBookings.values()]
    .filter((booking) => getBookingDateFromInstant(booking.start.toISOString()) === date)
    .map((booking) => ({ end: booking.end, start: booking.start }));
}

export class MockCalendarProvider implements CalendarProvider {
  readonly mode = "mock" as const;

  async getAvailableSlots(
    input: Parameters<CalendarProvider["getAvailableSlots"]>[0],
  ): Promise<BookingSlot[]> {
    const candidates = buildCandidateSlots(input);
    return removeBusySlots(candidates, [
      ...getSeededBusyRanges(input.date),
      ...getBookedRanges(input.date),
    ]);
  }

  async createBooking(input: CreateBookingInput): Promise<BookingConfirmation> {
    return withSlotLock(input.start, async () => {
      const date = getBookingDateFromInstant(input.start);
      const bookingFingerprint = getBookingFingerprint(input);

      if (!date) {
        throw new SlotUnavailableError();
      }

      const existingBooking = mockBookings.get(input.start);

      if (existingBooking) {
        if (existingBooking.bookingFingerprint === bookingFingerprint) {
          return {
            end: existingBooking.end.toISOString(),
            id: existingBooking.id,
            providerMode: this.mode,
            start: existingBooking.start.toISOString(),
          };
        }

        throw new SlotUnavailableError();
      }

      const availableSlots = await this.getAvailableSlots({
        date,
        locale: input.locale,
        serviceId: input.serviceId,
      });
      const selectedSlot = availableSlots.find((slot) => slot.start === input.start);

      if (!selectedSlot) {
        throw new SlotUnavailableError();
      }

      const id = `mock-${randomUUID()}`;
      mockBookings.set(input.start, {
        bookingFingerprint,
        end: new Date(selectedSlot.end),
        id,
        start: new Date(selectedSlot.start),
      });

      return {
        end: selectedSlot.end,
        id,
        providerMode: this.mode,
        start: selectedSlot.start,
      };
    });
  }
}
