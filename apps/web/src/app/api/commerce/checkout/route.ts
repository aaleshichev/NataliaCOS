import { NextResponse } from "next/server";

import { checkRateLimit, getRequestIp } from "@/lib/booking/rate-limit";
import { BookingPayloadTooLargeError, readJsonBodyWithinLimit } from "@/lib/booking/request-body";
import { getCommerceStoreAdapter } from "@/lib/commerce";
import { inspectCheckoutRequest } from "@/lib/commerce/checkout-request";
import { validateSubmitOrderInput } from "@/lib/commerce/checkout-validation";

export const dynamic = "force-dynamic";

const noStoreHeaders = { "cache-control": "no-store, max-age=0" };

export async function POST(request: Request) {
  const requestRejection = inspectCheckoutRequest(request);
  if (requestRejection) {
    return NextResponse.json(
      { error: requestRejection.error },
      { headers: noStoreHeaders, status: requestRejection.status },
    );
  }

  const rateLimit = checkRateLimit({
    identifier: getRequestIp(request.headers),
    limit: 5,
    scope: "commerce-checkout",
    windowMilliseconds: 15 * 60_000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "rate_limited" }, { headers: noStoreHeaders, status: 429 });
  }

  const adapter = getCommerceStoreAdapter();
  if (!adapter) {
    return NextResponse.json(
      { error: "commerce_disabled" },
      { headers: noStoreHeaders, status: 404 },
    );
  }

  // The Medusa adapter contract is implemented for integration testing, but
  // public checkout stays closed until the legal/payment launch is approved.
  // Reject before reading the request body so customer PII is never ingested.
  if (adapter.mode === "medusa") {
    return NextResponse.json(
      { error: "checkout_not_live" },
      { headers: noStoreHeaders, status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await readJsonBodyWithinLimit(request, 16_000);
  } catch (error) {
    return NextResponse.json(
      { error: "invalid_request" },
      { headers: noStoreHeaders, status: error instanceof BookingPayloadTooLargeError ? 413 : 400 },
    );
  }

  const validation = validateSubmitOrderInput(body);
  if (!validation.ok) {
    return NextResponse.json(
      { error: "invalid_request" },
      { headers: noStoreHeaders, status: 400 },
    );
  }

  try {
    const order = await adapter.submitOrder(validation.value);
    return NextResponse.json(
      { displayId: order.displayId, mode: order.mode, total: order.total },
      { headers: noStoreHeaders },
    );
  } catch {
    return NextResponse.json(
      { error: "checkout_unavailable" },
      { headers: noStoreHeaders, status: 503 },
    );
  }
}
