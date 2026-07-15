import { createHash } from "node:crypto";

import type { CreateBookingInput } from "./types";

export function getBookingFingerprint(input: CreateBookingInput): string {
  return createHash("sha256")
    .update(
      JSON.stringify([
        input.bookingKey,
        input.locale,
        input.serviceId,
        input.start,
        input.customer.name,
        input.customer.phone,
        input.customer.comment ?? "",
      ]),
    )
    .digest("hex");
}
