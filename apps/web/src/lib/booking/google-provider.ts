import "server-only";

import { createHash, createSign } from "node:crypto";

import { addCalendarDays, zonedDateTimeToUtc } from "./time-zone";
import { buildCandidateSlots, getBookingDateFromInstant, removeBusySlots } from "./availability";
import { getBookingFingerprint } from "./booking-fingerprint";
import { BookingConfigurationError, SlotUnavailableError } from "./errors";
import {
  buildGoogleCalendarEvent,
  buildGoogleFreeBusyRequest,
  buildGoogleServiceAccountClaims,
  getCancelledGoogleEventEtag,
  GoogleCalendarContractError,
  isMatchingGoogleBookingEvent,
  parseGoogleBusyRanges,
  shouldRestoreCancelledGoogleEvent,
} from "./google-contract";
import { withSlotLock } from "./slot-lock";
import type {
  BookingConfirmation,
  BookingSlot,
  CalendarProvider,
  CreateBookingInput,
} from "./types";

type GoogleCalendarConfiguration = {
  calendarId: string;
  clientEmail: string;
  privateKey: string;
};

type CachedToken = {
  expiresAt: number;
  subject: string;
  value: string;
};

let cachedToken: CachedToken | null = null;
const googleRequestTimeoutMilliseconds = 8_000;

function base64Url(value: string | Buffer): string {
  return Buffer.from(value).toString("base64url");
}

function getGoogleCalendarConfiguration(): GoogleCalendarConfiguration {
  const calendarId = process.env.GOOGLE_CALENDAR_ID?.trim();
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();

  if (!calendarId || !clientEmail || !privateKey) {
    throw new BookingConfigurationError(
      "Google Calendar mode requires its dedicated calendar and service-account configuration.",
    );
  }

  return { calendarId, clientEmail, privateKey };
}

async function getAccessToken(configuration: GoogleCalendarConfiguration): Promise<string> {
  const now = Math.floor(Date.now() / 1000);

  if (
    cachedToken &&
    cachedToken.subject === configuration.clientEmail &&
    cachedToken.expiresAt > now + 60
  ) {
    return cachedToken.value;
  }

  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64Url(
    JSON.stringify(buildGoogleServiceAccountClaims(configuration.clientEmail, now)),
  );
  const unsignedToken = `${header}.${claims}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsignedToken);
  signer.end();
  const assertion = `${unsignedToken}.${base64Url(signer.sign(configuration.privateKey))}`;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    body: new URLSearchParams({
      assertion,
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    }),
    cache: "no-store",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    method: "POST",
    signal: AbortSignal.timeout(googleRequestTimeoutMilliseconds),
  });

  if (!response.ok) {
    throw new BookingConfigurationError("Google Calendar authentication failed.");
  }

  const tokenResponse = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!tokenResponse.access_token) {
    throw new BookingConfigurationError("Google Calendar returned no access token.");
  }

  cachedToken = {
    expiresAt: now + (tokenResponse.expires_in ?? 3600),
    subject: configuration.clientEmail,
    value: tokenResponse.access_token,
  };
  return cachedToken.value;
}

async function googleRequest(
  configuration: GoogleCalendarConfiguration,
  url: string,
  init: RequestInit,
): Promise<Response> {
  const accessToken = await getAccessToken(configuration);
  return fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
      ...init.headers,
    },
    signal: init.signal ?? AbortSignal.timeout(googleRequestTimeoutMilliseconds),
  });
}

async function getExistingGoogleEvent(
  configuration: GoogleCalendarConfiguration,
  eventId: string,
): Promise<unknown | null> {
  const calendarId = encodeURIComponent(configuration.calendarId);
  const response = await googleRequest(
    configuration,
    `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events/${encodeURIComponent(eventId)}?fields=end,etag,extendedProperties,start,status`,
    { method: "GET" },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Google Calendar could not reconcile the existing event.");
  }

  return response.json() as Promise<unknown>;
}

export class GoogleCalendarProvider implements CalendarProvider {
  readonly mode = "google" as const;
  private readonly configuration: GoogleCalendarConfiguration;

  constructor() {
    this.configuration = getGoogleCalendarConfiguration();
  }

  async getAvailableSlots(
    input: Parameters<CalendarProvider["getAvailableSlots"]>[0],
  ): Promise<BookingSlot[]> {
    const candidates = buildCandidateSlots(input);

    if (candidates.length === 0) {
      return [];
    }

    const nextDate = addCalendarDays(input.date, 1);
    const response = await googleRequest(
      this.configuration,
      "https://www.googleapis.com/calendar/v3/freeBusy",
      {
        body: JSON.stringify(
          buildGoogleFreeBusyRequest({
            calendarId: this.configuration.calendarId,
            timeMax: zonedDateTimeToUtc(nextDate, "00:00").toISOString(),
            timeMin: zonedDateTimeToUtc(input.date, "00:00").toISOString(),
          }),
        ),
        method: "POST",
      },
    );

    if (response.status === 401 || response.status === 403) {
      throw new BookingConfigurationError("Google Calendar cannot read the configured calendar.");
    }

    if (!response.ok) {
      throw new Error("Google Calendar availability request failed.");
    }

    const payload: unknown = await response.json();

    try {
      return removeBusySlots(
        candidates,
        parseGoogleBusyRanges(payload, this.configuration.calendarId),
      );
    } catch (error) {
      if (error instanceof GoogleCalendarContractError) {
        throw new BookingConfigurationError(error.message);
      }

      throw error;
    }
  }

  async createBooking(input: CreateBookingInput): Promise<BookingConfirmation> {
    return withSlotLock(input.start, async () => {
      const date = getBookingDateFromInstant(input.start);

      if (!date) {
        throw new SlotUnavailableError();
      }

      const candidateSlot = buildCandidateSlots({
        date,
        locale: input.locale,
        serviceId: input.serviceId,
      }).find((slot) => slot.start === input.start);

      if (!candidateSlot) {
        throw new SlotUnavailableError();
      }

      const eventId = `nm${createHash("sha256").update(input.start).digest("hex").slice(0, 48)}`;
      const bookingFingerprint = getBookingFingerprint(input);

      const available = await this.getAvailableSlots({
        date,
        locale: input.locale,
        serviceId: input.serviceId,
      });
      const selectedSlot = available.find((slot) => slot.start === input.start);

      if (!selectedSlot) {
        const existingEvent = await getExistingGoogleEvent(this.configuration, eventId);

        if (
          existingEvent &&
          isMatchingGoogleBookingEvent(existingEvent, {
            bookingFingerprint,
            end: candidateSlot.end,
            start: candidateSlot.start,
          })
        ) {
          return {
            end: candidateSlot.end,
            id: eventId,
            providerMode: this.mode,
            start: candidateSlot.start,
          };
        }

        throw new SlotUnavailableError();
      }

      const calendarId = encodeURIComponent(this.configuration.calendarId);
      const event = buildGoogleCalendarEvent({
        booking: input,
        bookingFingerprint,
        eventId,
        slot: selectedSlot,
      });
      const response = await googleRequest(
        this.configuration,
        `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?sendUpdates=none`,
        {
          body: JSON.stringify(event),
          method: "POST",
        },
      );

      if (response.status === 409) {
        const existingEvent = await getExistingGoogleEvent(this.configuration, eventId);

        if (
          existingEvent &&
          isMatchingGoogleBookingEvent(existingEvent, {
            bookingFingerprint,
            end: selectedSlot.end,
            start: selectedSlot.start,
          })
        ) {
          return {
            end: selectedSlot.end,
            id: eventId,
            providerMode: this.mode,
            start: selectedSlot.start,
          };
        }

        const cancelledEventEtag = getCancelledGoogleEventEtag(existingEvent);

        if (
          cancelledEventEtag &&
          shouldRestoreCancelledGoogleEvent(existingEvent, bookingFingerprint)
        ) {
          const restoreResponse = await googleRequest(
            this.configuration,
            `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events/${encodeURIComponent(eventId)}?sendUpdates=none`,
            {
              body: JSON.stringify({ ...event, id: undefined }),
              headers: { "if-match": cancelledEventEtag },
              method: "PUT",
            },
          );

          if (restoreResponse.status === 409 || restoreResponse.status === 412) {
            throw new SlotUnavailableError();
          }

          if (!restoreResponse.ok) {
            throw new Error("Google Calendar could not restore the cancelled slot.");
          }

          return {
            end: selectedSlot.end,
            id: eventId,
            providerMode: this.mode,
            start: selectedSlot.start,
          };
        }

        throw new SlotUnavailableError();
      }

      if (!response.ok) {
        throw new Error("Google Calendar event creation failed.");
      }

      return {
        end: selectedSlot.end,
        id: eventId,
        providerMode: this.mode,
        start: selectedSlot.start,
      };
    });
  }
}
