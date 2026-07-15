import { BOOKING_TIME_ZONE, bookingRules } from "@/lib/booking/config";
import type { BookingLocale } from "@/lib/booking/types";

const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
const timePattern = /^(\d{2}):(\d{2})$/;

type DateParts = {
  day: number;
  month: number;
  year: number;
};

function parseDateParts(value: string): DateParts | null {
  const match = datePattern.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return { day, month, year };
}

function readZonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    month: "2-digit",
    second: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return {
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    month: Number(values.month),
    second: Number(values.second),
    year: Number(values.year),
  };
}

export function isValidBookingDate(value: string): boolean {
  return parseDateParts(value) !== null;
}

export function formatDateInBookingZone(date: Date): string {
  const parts = readZonedParts(date, BOOKING_TIME_ZONE);

  return `${parts.year.toString().padStart(4, "0")}-${parts.month
    .toString()
    .padStart(2, "0")}-${parts.day.toString().padStart(2, "0")}`;
}

export function addCalendarDays(value: string, days: number): string {
  const parts = parseDateParts(value);

  if (!parts) {
    throw new Error("Invalid calendar date.");
  }

  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
  return date.toISOString().slice(0, 10);
}

export function getCalendarWeekday(value: string): number {
  const parts = parseDateParts(value);

  if (!parts) {
    throw new Error("Invalid calendar date.");
  }

  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
}

/** Convert a wall-clock value in the clinic timezone into an absolute instant. */
export function zonedDateTimeToUtc(dateValue: string, timeValue: string): Date {
  const date = parseDateParts(dateValue);
  const time = timePattern.exec(timeValue);

  if (!date || !time) {
    throw new Error("Invalid zoned date/time.");
  }

  const hour = Number(time[1]);
  const minute = Number(time[2]);

  if (hour > 23 || minute > 59) {
    throw new Error("Invalid zoned time.");
  }

  const desired = Date.UTC(date.year, date.month - 1, date.day, hour, minute, 0);
  let guess = desired;

  for (let iteration = 0; iteration < 3; iteration += 1) {
    const observed = readZonedParts(new Date(guess), BOOKING_TIME_ZONE);
    const observedUtc = Date.UTC(
      observed.year,
      observed.month - 1,
      observed.day,
      observed.hour,
      observed.minute,
      observed.second,
    );
    guess += desired - observedUtc;
  }

  return new Date(guess);
}

export function formatSlotLabel(start: Date, locale: BookingLocale): string {
  return new Intl.DateTimeFormat(locale === "he" ? "he-IL" : "ru-RU", {
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    timeZone: BOOKING_TIME_ZONE,
  }).format(start);
}

export function getBookingDateBounds(now = new Date()) {
  const minimumInstant = new Date(now.getTime() + bookingRules.minNoticeHours * 60 * 60 * 1000);
  const minimumDate = formatDateInBookingZone(minimumInstant);
  const maximumDate = addCalendarDays(formatDateInBookingZone(now), bookingRules.maxAdvanceDays);

  return { maximumDate, minimumDate };
}
