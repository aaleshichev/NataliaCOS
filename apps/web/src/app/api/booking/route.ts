import { NextResponse } from "next/server";

import { getStorefrontCopy } from "@/content/storefront";
import {
  BookingConfigurationError,
  BookingValidationError,
  SlotUnavailableError,
} from "@/lib/booking/errors";
import { getCalendarProvider } from "@/lib/booking/provider";
import { checkRateLimit, getRequestIp } from "@/lib/booking/rate-limit";
import { BookingPayloadTooLargeError, readJsonBodyWithinLimit } from "@/lib/booking/request-body";
import { hasTrustedRequestOrigin } from "@/lib/booking/request-origin";
import { validateBookingRequest } from "@/lib/booking/request-validation";

export const dynamic = "force-dynamic";

const noStoreHeaders = { "cache-control": "no-store, max-age=0" };

export async function POST(request: Request) {
  if (!hasTrustedRequestOrigin(request)) {
    return NextResponse.json(
      { error: "origin_mismatch" },
      { headers: noStoreHeaders, status: 403 },
    );
  }

  const rateLimit = checkRateLimit({
    identifier: getRequestIp(request.headers),
    limit: 5,
    scope: "booking-create",
    windowMilliseconds: 15 * 60_000,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "rate_limited" }, { headers: noStoreHeaders, status: 429 });
  }

  try {
    const requestBody = await readJsonBodyWithinLimit(request, 12_000);
    const bookingRequest = validateBookingRequest(requestBody);

    if (bookingRequest.website) {
      return NextResponse.json({ accepted: true }, { headers: noStoreHeaders, status: 202 });
    }

    const serviceName = getStorefrontCopy(bookingRequest.locale).services[bookingRequest.serviceId]
      .name;
    const provider = getCalendarProvider();
    const confirmation = await provider.createBooking({
      bookingKey: bookingRequest.bookingKey,
      customer: {
        ...(bookingRequest.comment ? { comment: bookingRequest.comment } : {}),
        name: bookingRequest.name,
        phone: bookingRequest.phone,
      },
      locale: bookingRequest.locale,
      serviceId: bookingRequest.serviceId,
      serviceName,
      start: bookingRequest.start,
    });

    return NextResponse.json(
      {
        booking: {
          end: confirmation.end,
          providerMode: confirmation.providerMode,
          start: confirmation.start,
        },
        ok: true,
      },
      { headers: noStoreHeaders, status: 201 },
    );
  } catch (error) {
    if (error instanceof BookingPayloadTooLargeError) {
      return NextResponse.json(
        { error: "invalid_request" },
        { headers: noStoreHeaders, status: 413 },
      );
    }

    if (error instanceof BookingValidationError || error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "invalid_request" },
        { headers: noStoreHeaders, status: 400 },
      );
    }

    if (error instanceof SlotUnavailableError) {
      return NextResponse.json(
        { error: "slot_unavailable" },
        { headers: noStoreHeaders, status: 409 },
      );
    }

    if (error instanceof BookingConfigurationError) {
      return NextResponse.json(
        { error: "provider_unavailable" },
        { headers: noStoreHeaders, status: 503 },
      );
    }

    return NextResponse.json({ error: "booking_failed" }, { headers: noStoreHeaders, status: 500 });
  }
}
