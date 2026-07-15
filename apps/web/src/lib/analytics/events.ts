import "client-only";

import { getAnalyticsConsent } from "@/lib/privacy/consent";

type SharedEventPayload = {
  locale: "he" | "ru";
  page_key: string;
};

export type ConversionEventPayloads = {
  booking_click: SharedEventPayload & {
    service_slug?: string;
  };
  whatsapp_click: SharedEventPayload;
  quiz_complete: SharedEventPayload & {
    quiz_id: string;
    result_key?: string;
  };
  add_to_cart: SharedEventPayload & {
    product_id: string;
    currency?: "ILS";
    value?: number;
  };
};

export type ConversionEventName = keyof ConversionEventPayloads;

function compactPayload(payload: object): Record<string, string | number> {
  return Object.fromEntries(
    Object.entries(payload).filter(
      (entry): entry is [string, string | number] =>
        typeof entry[1] === "string" || typeof entry[1] === "number",
    ),
  );
}

export function trackConversionEvent<EventName extends ConversionEventName>(
  eventName: EventName,
  payload: ConversionEventPayloads[EventName],
): boolean {
  if (typeof window === "undefined" || getAnalyticsConsent() !== "accepted") {
    return false;
  }

  const eventPayload = compactPayload(payload);
  let sent = false;

  if (window.gtag) {
    window.gtag("event", eventName, eventPayload);
    sent = true;
  }

  if (window.fbq) {
    window.fbq("trackCustom", eventName, eventPayload);
    sent = true;
  }

  return sent;
}

export function trackQuizComplete(payload: ConversionEventPayloads["quiz_complete"]): boolean {
  return trackConversionEvent("quiz_complete", payload);
}

export function trackAddToCart(payload: ConversionEventPayloads["add_to_cart"]): boolean {
  return trackConversionEvent("add_to_cart", payload);
}
