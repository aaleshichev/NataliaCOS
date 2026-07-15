import "server-only";

import { BookingConfigurationError } from "./errors";
import { GoogleCalendarProvider } from "./google-provider";
import { MockCalendarProvider } from "./mock-provider";
import type { BookingProviderMode, CalendarProvider } from "./types";

export function getBookingProviderMode(): BookingProviderMode {
  const configuredMode = process.env.BOOKING_PROVIDER?.trim().toLowerCase();

  if (!configuredMode || configuredMode === "mock") {
    return "mock";
  }

  if (configuredMode === "google") {
    return "google";
  }

  throw new BookingConfigurationError("BOOKING_PROVIDER must be either mock or google.");
}

export function getCalendarProvider(): CalendarProvider {
  return getBookingProviderMode() === "google"
    ? new GoogleCalendarProvider()
    : new MockCalendarProvider();
}
