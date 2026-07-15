import { BOOKING_TIME_ZONE, bookingRules, getBookingServiceRule } from "@/lib/booking/config";
import {
  formatDateInBookingZone,
  formatSlotLabel,
  getCalendarWeekday,
  isValidBookingDate,
  zonedDateTimeToUtc,
} from "@/lib/booking/time-zone";
import type { BookingLocale, BookingServiceId, BookingSlot } from "@/lib/booking/types";

export type BusyRange = {
  end: Date;
  start: Date;
};

function overlapsBusyRange(start: Date, end: Date, busy: BusyRange): boolean {
  const bufferMilliseconds = bookingRules.bufferMinutes * 60 * 1000;

  return (
    start.getTime() < busy.end.getTime() + bufferMilliseconds &&
    end.getTime() + bufferMilliseconds > busy.start.getTime()
  );
}

export function buildCandidateSlots(input: {
  date: string;
  locale: BookingLocale;
  now?: Date;
  serviceId: BookingServiceId;
}): BookingSlot[] {
  const { date, locale, serviceId } = input;
  const now = input.now ?? new Date();

  if (!isValidBookingDate(date)) {
    return [];
  }

  const selectedDay = getCalendarWeekday(date);
  const windows =
    bookingRules.workingHours[selectedDay as keyof typeof bookingRules.workingHours] ?? [];
  const durationMinutes = getBookingServiceRule(serviceId).durationMinutes;
  const minimumStart = now.getTime() + bookingRules.minNoticeHours * 60 * 60 * 1000;
  const maximumStart = now.getTime() + bookingRules.maxAdvanceDays * 24 * 60 * 60 * 1000;
  const slots: BookingSlot[] = [];

  for (const window of windows) {
    const opensAt = zonedDateTimeToUtc(date, window.open);
    const closesAt = zonedDateTimeToUtc(date, window.close);

    for (
      let startTime = opensAt.getTime();
      startTime + durationMinutes * 60 * 1000 <= closesAt.getTime();
      startTime += bookingRules.slotStepMinutes * 60 * 1000
    ) {
      if (startTime < minimumStart || startTime > maximumStart) {
        continue;
      }

      const start = new Date(startTime);
      const end = new Date(startTime + durationMinutes * 60 * 1000);
      slots.push({
        end: end.toISOString(),
        label: formatSlotLabel(start, locale),
        start: start.toISOString(),
      });
    }
  }

  return slots;
}

export function removeBusySlots(slots: BookingSlot[], busyRanges: BusyRange[]): BookingSlot[] {
  return slots.filter((slot) => {
    const start = new Date(slot.start);
    const end = new Date(slot.end);
    return !busyRanges.some((busy) => overlapsBusyRange(start, end, busy));
  });
}

export function getBookingDateFromInstant(value: string): string | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : formatDateInBookingZone(date);
}

export function getBookingTimeZone(): string {
  return BOOKING_TIME_ZONE;
}
