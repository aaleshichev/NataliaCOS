import { BookingValidationError } from "./errors";
import {
  isBookingLocale,
  isBookingServiceId,
  type BookingLocale,
  type BookingServiceId,
} from "./types";

export type ValidatedBookingRequest = {
  bookingKey: string;
  comment?: string;
  locale: BookingLocale;
  name: string;
  phone: string;
  privacyAccepted: true;
  serviceId: BookingServiceId;
  start: string;
  website: string;
};

function readString(value: unknown, maximumLength: number): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .normalize("NFKC")
    .trim()
    .slice(0, maximumLength + 1);
}

export function validateBookingRequest(value: unknown): ValidatedBookingRequest {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new BookingValidationError();
  }

  const input = value as Record<string, unknown>;
  const bookingKey = readString(input.bookingKey, 64);
  const locale = input.locale;
  const serviceId = input.serviceId;
  const name = readString(input.name, 80);
  const phone = readString(input.phone, 30);
  const comment = readString(input.comment, 500);
  const website = readString(input.website, 200);
  const start = readString(input.start, 40);
  const startDate = new Date(start);
  const phoneDigits = phone.replace(/\D/g, "");

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bookingKey) ||
    !isBookingLocale(locale) ||
    !isBookingServiceId(serviceId) ||
    name.length < 2 ||
    name.length > 80 ||
    phone.length > 30 ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15 ||
    !/^[+\d\s().-]+$/.test(phone) ||
    comment.length > 500 ||
    Number.isNaN(startDate.getTime()) ||
    startDate.toISOString() !== start ||
    input.privacyAccepted !== true
  ) {
    throw new BookingValidationError();
  }

  return {
    bookingKey,
    ...(comment ? { comment } : {}),
    locale,
    name,
    phone,
    privacyAccepted: true,
    serviceId,
    start,
    website,
  };
}
