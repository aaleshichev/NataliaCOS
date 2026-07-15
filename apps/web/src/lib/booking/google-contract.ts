import type { BookingSlot, CreateBookingInput } from "./types";

export type GoogleBusyRange = {
  end: Date;
  start: Date;
};

export class GoogleCalendarContractError extends Error {
  constructor(message = "Google Calendar returned an invalid response.") {
    super(message);
    this.name = "GoogleCalendarContractError";
  }
}

export const googleCalendarScopes = [
  "https://www.googleapis.com/auth/calendar.freebusy",
  "https://www.googleapis.com/auth/calendar.events",
] as const;

export function buildGoogleServiceAccountClaims(clientEmail: string, issuedAt: number) {
  return {
    aud: "https://oauth2.googleapis.com/token",
    exp: issuedAt + 3600,
    iat: issuedAt,
    iss: clientEmail,
    scope: googleCalendarScopes.join(" "),
  };
}

export function buildGoogleFreeBusyRequest(input: {
  calendarId: string;
  timeMax: string;
  timeMin: string;
}) {
  return {
    items: [{ id: input.calendarId }],
    timeMax: input.timeMax,
    timeMin: input.timeMin,
    timeZone: "Asia/Jerusalem",
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function escapeCalendarDescription(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function parseGoogleBusyRanges(payload: unknown, calendarId: string): GoogleBusyRange[] {
  if (!isRecord(payload) || !isRecord(payload.calendars)) {
    throw new GoogleCalendarContractError();
  }

  const calendar = payload.calendars[calendarId];

  if (!isRecord(calendar)) {
    throw new GoogleCalendarContractError("Google Calendar omitted the requested calendar.");
  }

  if (calendar.errors !== undefined) {
    if (!Array.isArray(calendar.errors) || calendar.errors.length > 0) {
      throw new GoogleCalendarContractError(
        "Google Calendar could not read calendar availability.",
      );
    }
  }

  if (!Array.isArray(calendar.busy)) {
    throw new GoogleCalendarContractError("Google Calendar omitted its busy ranges.");
  }

  return calendar.busy.map((value) => {
    if (!isRecord(value) || typeof value.start !== "string" || typeof value.end !== "string") {
      throw new GoogleCalendarContractError();
    }

    const start = new Date(value.start);
    const end = new Date(value.end);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start.getTime() >= end.getTime()
    ) {
      throw new GoogleCalendarContractError();
    }

    return { end, start };
  });
}

export function buildGoogleCalendarEvent(input: {
  booking: CreateBookingInput;
  bookingFingerprint: string;
  eventId: string;
  slot: BookingSlot;
}) {
  const description = [
    `Name: ${escapeCalendarDescription(input.booking.customer.name.replace(/\s+/g, " "))}`,
    `Phone / WhatsApp: ${escapeCalendarDescription(input.booking.customer.phone)}`,
    input.booking.customer.comment
      ? `Comment: ${escapeCalendarDescription(input.booking.customer.comment)}`
      : null,
    "Source: natalya-milner.com booking form",
  ]
    .filter(Boolean)
    .join("\n");

  return {
    description,
    end: { dateTime: input.slot.end, timeZone: "Asia/Jerusalem" },
    extendedProperties: {
      private: {
        bookingFingerprint: input.bookingFingerprint,
        bookingLocale: input.booking.locale,
        bookingService: input.booking.serviceId,
        source: "natalya-milner-site",
      },
    },
    id: input.eventId,
    start: { dateTime: input.slot.start, timeZone: "Asia/Jerusalem" },
    status: "confirmed",
    summary: input.booking.serviceName,
    visibility: "private",
  };
}

export function isMatchingGoogleBookingEvent(
  payload: unknown,
  expected: { bookingFingerprint: string; end: string; start: string },
): boolean {
  if (!isRecord(payload) || payload.status === "cancelled") {
    return false;
  }

  const start = isRecord(payload.start) ? payload.start.dateTime : undefined;
  const end = isRecord(payload.end) ? payload.end.dateTime : undefined;

  const startInstant = typeof start === "string" ? new Date(start).getTime() : Number.NaN;
  const endInstant = typeof end === "string" ? new Date(end).getTime() : Number.NaN;
  const expectedStartInstant = new Date(expected.start).getTime();
  const expectedEndInstant = new Date(expected.end).getTime();

  return (
    !Number.isNaN(startInstant) &&
    !Number.isNaN(endInstant) &&
    startInstant === expectedStartInstant &&
    endInstant === expectedEndInstant &&
    getGoogleBookingFingerprint(payload) === expected.bookingFingerprint
  );
}

export function getGoogleBookingFingerprint(payload: unknown): string | null {
  if (!isRecord(payload) || !isRecord(payload.extendedProperties)) {
    return null;
  }

  const privateProperties = payload.extendedProperties.private;

  if (!isRecord(privateProperties) || typeof privateProperties.bookingFingerprint !== "string") {
    return null;
  }

  return privateProperties.bookingFingerprint;
}

export function getCancelledGoogleEventEtag(payload: unknown): string | null {
  if (!isRecord(payload) || payload.status !== "cancelled" || typeof payload.etag !== "string") {
    return null;
  }

  return payload.etag;
}

export function shouldRestoreCancelledGoogleEvent(
  payload: unknown,
  bookingFingerprint: string,
): boolean {
  return Boolean(
    getCancelledGoogleEventEtag(payload) &&
    getGoogleBookingFingerprint(payload) !== bookingFingerprint,
  );
}
