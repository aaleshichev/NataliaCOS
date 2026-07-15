import assert from "node:assert/strict";
import test from "node:test";

import {
  buildGoogleCalendarEvent,
  buildGoogleFreeBusyRequest,
  buildGoogleServiceAccountClaims,
  getCancelledGoogleEventEtag,
  getGoogleBookingFingerprint,
  GoogleCalendarContractError,
  isMatchingGoogleBookingEvent,
  parseGoogleBusyRanges,
  shouldRestoreCancelledGoogleEvent,
} from "./google-contract.ts";

const calendarId = "clinic@example.com";

test("OAuth and freeBusy contracts use least-privilege scopes and the clinic timezone", () => {
  const claims = buildGoogleServiceAccountClaims("service@example.com", 1_700_000_000);
  assert.deepEqual(claims, {
    aud: "https://oauth2.googleapis.com/token",
    exp: 1_700_003_600,
    iat: 1_700_000_000,
    iss: "service@example.com",
    scope:
      "https://www.googleapis.com/auth/calendar.freebusy https://www.googleapis.com/auth/calendar.events",
  });
  assert.deepEqual(
    buildGoogleFreeBusyRequest({
      calendarId,
      timeMax: "2026-07-21T21:00:00.000Z",
      timeMin: "2026-07-20T21:00:00.000Z",
    }),
    {
      items: [{ id: calendarId }],
      timeMax: "2026-07-21T21:00:00.000Z",
      timeMin: "2026-07-20T21:00:00.000Z",
      timeZone: "Asia/Jerusalem",
    },
  );
});

test("freeBusy parsing is fail-closed and preserves valid busy ranges", () => {
  const ranges = parseGoogleBusyRanges(
    {
      calendars: {
        [calendarId]: {
          busy: [{ end: "2026-07-20T08:00:00.000Z", start: "2026-07-20T07:00:00.000Z" }],
        },
      },
    },
    calendarId,
  );

  assert.deepEqual(ranges, [
    { end: new Date("2026-07-20T08:00:00.000Z"), start: new Date("2026-07-20T07:00:00.000Z") },
  ]);

  assert.throws(
    () =>
      parseGoogleBusyRanges(
        {
          calendars: {
            [calendarId]: { busy: [], errors: [{ reason: "notFound" }] },
          },
        },
        calendarId,
      ),
    GoogleCalendarContractError,
  );
  assert.throws(
    () => parseGoogleBusyRanges({ calendars: {} }, calendarId),
    GoogleCalendarContractError,
  );
  assert.throws(
    () =>
      parseGoogleBusyRanges(
        { calendars: { [calendarId]: { busy: [{ end: "bad", start: "also-bad" }] } } },
        calendarId,
      ),
    GoogleCalendarContractError,
  );
});

test("event contract is private, scoped, and carries the idempotency hash", () => {
  const event = buildGoogleCalendarEvent({
    booking: {
      bookingKey: "550e8400-e29b-41d4-a716-446655440000",
      customer: {
        comment: "Please call first <script>alert(1)</script>",
        name: "Test Client",
        phone: "+972501234567",
      },
      locale: "ru",
      serviceId: "acne",
      serviceName: "Acne consultation",
      start: "2026-07-20T06:00:00.000Z",
    },
    bookingFingerprint: "request-fingerprint",
    eventId: "nm-event-id",
    slot: {
      end: "2026-07-20T07:15:00.000Z",
      label: "09:00",
      start: "2026-07-20T06:00:00.000Z",
    },
  });

  assert.equal(event.visibility, "private");
  assert.equal(event.id, "nm-event-id");
  assert.equal(event.extendedProperties.private.bookingFingerprint, "request-fingerprint");
  assert.equal(event.extendedProperties.private.bookingService, "acne");
  assert.equal(event.start.timeZone, "Asia/Jerusalem");
  assert.equal(event.end.timeZone, "Asia/Jerusalem");
  assert.doesNotMatch(JSON.stringify(event), /550e8400-e29b-41d4-a716-446655440000/);
  assert.doesNotMatch(event.description, /<script>/);
  assert.match(event.description, /&lt;script&gt;/);
});

test("a 409 is idempotent only for the same key and exact slot", () => {
  const payload = {
    end: { dateTime: "2026-07-20T07:15:00.000Z" },
    extendedProperties: { private: { bookingFingerprint: "request-fingerprint" } },
    start: { dateTime: "2026-07-20T06:00:00.000Z" },
    status: "confirmed",
  };

  assert.equal(
    isMatchingGoogleBookingEvent(payload, {
      bookingFingerprint: "request-fingerprint",
      end: "2026-07-20T07:15:00.000Z",
      start: "2026-07-20T06:00:00.000Z",
    }),
    true,
  );
  assert.equal(
    isMatchingGoogleBookingEvent(payload, {
      bookingFingerprint: "different-fingerprint",
      end: "2026-07-20T07:15:00.000Z",
      start: "2026-07-20T06:00:00.000Z",
    }),
    false,
  );
  assert.equal(
    isMatchingGoogleBookingEvent(
      { ...payload, status: "cancelled" },
      {
        bookingFingerprint: "request-fingerprint",
        end: "2026-07-20T07:15:00.000Z",
        start: "2026-07-20T06:00:00.000Z",
      },
    ),
    false,
  );
  assert.equal(getCancelledGoogleEventEtag({ etag: '"v2"', status: "cancelled" }), '"v2"');
  assert.equal(getCancelledGoogleEventEtag({ etag: '"v2"', status: "confirmed" }), null);
  assert.equal(getGoogleBookingFingerprint(payload), "request-fingerprint");
  assert.equal(getGoogleBookingFingerprint({ status: "cancelled" }), null);
  assert.equal(
    shouldRestoreCancelledGoogleEvent(
      { ...payload, etag: '"v2"', status: "cancelled" },
      "request-fingerprint",
    ),
    false,
  );
  assert.equal(
    shouldRestoreCancelledGoogleEvent(
      { ...payload, etag: '"v2"', status: "cancelled" },
      "new-request-fingerprint",
    ),
    true,
  );
});
