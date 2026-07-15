export type BookingProvider = "acuity" | "calendly";

export type ValidBookingEmbed = {
  provider: BookingProvider;
  url: string;
};

const TRUSTED_BOOKING_HOSTS: ReadonlyArray<{
  domain: string;
  provider: BookingProvider;
}> = [
  { domain: "calendly.com", provider: "calendly" },
  { domain: "acuityscheduling.com", provider: "acuity" },
  { domain: "squarespacescheduling.com", provider: "acuity" },
];

function hostnameMatches(hostname: string, trustedDomain: string): boolean {
  return hostname === trustedDomain || hostname.endsWith(`.${trustedDomain}`);
}

export function getValidBookingEmbed(rawUrl: string | null | undefined): ValidBookingEmbed | null {
  if (!rawUrl?.trim()) {
    return null;
  }

  try {
    const parsedUrl = new URL(rawUrl);

    if (parsedUrl.protocol !== "https:" || parsedUrl.username || parsedUrl.password) {
      return null;
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    const trustedHost = TRUSTED_BOOKING_HOSTS.find(({ domain }) =>
      hostnameMatches(hostname, domain),
    );

    if (!trustedHost) {
      return null;
    }

    return {
      provider: trustedHost.provider,
      url: parsedUrl.toString(),
    };
  } catch {
    return null;
  }
}

export function getSafeBookingFallbackHref(rawHref: string | undefined): string | null {
  if (!rawHref?.trim()) {
    return null;
  }

  if (rawHref.startsWith("/") && !rawHref.startsWith("//")) {
    return rawHref;
  }

  try {
    const parsedUrl = new URL(rawHref);
    return ["https:", "mailto:", "tel:"].includes(parsedUrl.protocol) ? parsedUrl.toString() : null;
  } catch {
    return null;
  }
}
