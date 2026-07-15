import { NextResponse } from "next/server";

import { BookingConfigurationError } from "@/lib/booking/errors";
import { getCalendarProvider } from "@/lib/booking/provider";
import { checkRateLimit, getRequestIp } from "@/lib/booking/rate-limit";
import { isValidBookingDate } from "@/lib/booking/time-zone";
import { isBookingLocale, isBookingServiceId } from "@/lib/booking/types";

export const dynamic = "force-dynamic";

const noStoreHeaders = { "cache-control": "no-store, max-age=0" };

export async function GET(request: Request) {
  const rateLimit = checkRateLimit({
    identifier: getRequestIp(request.headers),
    limit: 60,
    scope: "booking-slots",
    windowMilliseconds: 60_000,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "rate_limited" }, { headers: noStoreHeaders, status: 429 });
  }

  const url = new URL(request.url);
  const date = url.searchParams.get("date");
  const locale = url.searchParams.get("locale");
  const serviceId = url.searchParams.get("service");

  if (
    !date ||
    !isValidBookingDate(date) ||
    !isBookingLocale(locale) ||
    !isBookingServiceId(serviceId)
  ) {
    return NextResponse.json(
      { error: "invalid_request" },
      { headers: noStoreHeaders, status: 400 },
    );
  }

  try {
    const provider = getCalendarProvider();
    const slots = await provider.getAvailableSlots({ date, locale, serviceId });
    return NextResponse.json(
      { providerMode: provider.mode, slots, timeZone: "Asia/Jerusalem" },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    const status = error instanceof BookingConfigurationError ? 503 : 500;
    return NextResponse.json(
      { error: status === 503 ? "provider_unavailable" : "availability_failed" },
      { headers: noStoreHeaders, status },
    );
  }
}
