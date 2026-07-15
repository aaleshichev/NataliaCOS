import { hasTrustedRequestOrigin } from "../booking/request-origin.ts";

export type CheckoutRequestRejection = {
  error: "origin_mismatch" | "unsupported_media_type";
  status: 403 | 415;
};

export function inspectCheckoutRequest(request: Request): CheckoutRequestRejection | null {
  if (!hasTrustedRequestOrigin(request)) {
    return { error: "origin_mismatch", status: 403 };
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return { error: "unsupported_media_type", status: 415 };
  }

  return null;
}
