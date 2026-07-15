export const bookingServiceIds = [
  "acne",
  "pigmentation",
  "longevity",
  "laser",
  "laser-hair-removal",
] as const;

export type BookingServiceId = (typeof bookingServiceIds)[number];
export type BookingLocale = "he" | "ru";
export type BookingProviderMode = "google" | "mock";

export type BookingSlot = {
  end: string;
  label: string;
  start: string;
};

export type BookingServiceOption = {
  durationMinutes: number;
  id: BookingServiceId;
  name: string;
};

export type BookingCustomer = {
  comment?: string;
  name: string;
  phone: string;
};

export type CreateBookingInput = {
  bookingKey: string;
  customer: BookingCustomer;
  locale: BookingLocale;
  serviceId: BookingServiceId;
  serviceName: string;
  start: string;
};

export type BookingConfirmation = {
  end: string;
  id: string;
  providerMode: BookingProviderMode;
  start: string;
};

export type CalendarProvider = {
  readonly mode: BookingProviderMode;
  createBooking(input: CreateBookingInput): Promise<BookingConfirmation>;
  getAvailableSlots(input: {
    date: string;
    locale: BookingLocale;
    now?: Date;
    serviceId: BookingServiceId;
  }): Promise<BookingSlot[]>;
};

export function isBookingServiceId(value: unknown): value is BookingServiceId {
  return typeof value === "string" && bookingServiceIds.includes(value as BookingServiceId);
}

export function isBookingLocale(value: unknown): value is BookingLocale {
  return value === "he" || value === "ru";
}
