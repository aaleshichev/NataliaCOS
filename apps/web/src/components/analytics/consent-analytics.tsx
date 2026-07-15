"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";

import {
  getAnalyticsConsent,
  getServerAnalyticsConsentSnapshot,
  subscribeToAnalyticsConsent,
} from "@/lib/privacy/consent";

type GoogleTag = (...args: unknown[]) => void;

type MetaPixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  loaded: boolean;
  push: MetaPixel;
  queue: unknown[][];
  version: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[][];
    fbq?: MetaPixel;
    gtag?: GoogleTag;
  }
}

type ConsentAnalyticsProps = {
  gaMeasurementId?: string;
  metaPixelId?: string;
};

const deniedGoogleConsent = {
  ad_personalization: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  analytics_storage: "denied",
} as const;

const grantedGoogleConsent = {
  ad_personalization: "granted",
  ad_storage: "granted",
  ad_user_data: "granted",
  analytics_storage: "granted",
} as const;

function getValidGaMeasurementId(value: string | undefined): string | null {
  const candidate = value?.trim().toUpperCase();
  return candidate && /^G-[A-Z0-9]{6,20}$/.test(candidate) ? candidate : null;
}

function getValidMetaPixelId(value: string | undefined): string | null {
  const candidate = value?.trim();
  return candidate && /^\d{5,25}$/.test(candidate) ? candidate : null;
}

function isKnownAnalyticsCookie(name: string): boolean {
  return (
    name === "_fbp" ||
    name === "_fbc" ||
    name === "_ga" ||
    name === "_gid" ||
    name === "_gat" ||
    name === "_gcl_au" ||
    name.startsWith("_ga_") ||
    name.startsWith("_gat_")
  );
}

function getPlausibleCookieDomains(hostname: string): string[] {
  const normalizedHostname = hostname
    .trim()
    .replace(/^\.+|\.+$/g, "")
    .toLowerCase();

  if (
    !normalizedHostname ||
    normalizedHostname === "localhost" ||
    normalizedHostname.includes(":") ||
    /^\d+(?:\.\d+){3}$/.test(normalizedHostname)
  ) {
    return [];
  }

  const labels = normalizedHostname.split(".").filter(Boolean);
  const commonSecondLevelDomains = new Set(["ac", "co", "com", "edu", "gov", "net", "org"]);
  const hasCountryCodePublicSuffix =
    labels.at(-1)?.length === 2 && commonSecondLevelDomains.has(labels.at(-2) ?? "");
  const minimumLabelCount = hasCountryCodePublicSuffix ? 3 : 2;
  const domains: string[] = [];

  for (let index = 0; labels.length - index >= minimumLabelCount; index += 1) {
    domains.push(labels.slice(index).join("."));
  }

  return domains;
}

function expireCookie(cookieName: string, domain?: string): void {
  const domainAttribute = domain ? `; Domain=${domain}` : "";
  document.cookie = `${cookieName}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax${domainAttribute}`;
}

function removeAnalyticsCookies(): void {
  const cookieNames = document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0]?.trim())
    .filter((name): name is string => Boolean(name && isKnownAnalyticsCookie(name)));
  const domainScopes = getPlausibleCookieDomains(window.location.hostname);

  for (const cookieName of cookieNames) {
    expireCookie(cookieName);

    for (const domain of domainScopes) {
      expireCookie(cookieName, domain);
    }
  }
}

function setGoogleAnalyticsDisabled(measurementId: string, disabled: boolean): void {
  const windowProperties = window as unknown as Record<string, unknown>;
  const disableKey = `ga-disable-${measurementId}`;

  if (disabled) {
    windowProperties[disableKey] = true;
    return;
  }

  delete windowProperties[disableKey];
}

function withdrawAnalyticsConsent(
  gaMeasurementId: string | null,
  metaPixelId: string | null,
): void {
  if (gaMeasurementId) {
    window.gtag?.("consent", "update", deniedGoogleConsent);
    setGoogleAnalyticsDisabled(gaMeasurementId, true);
  }

  if (metaPixelId) {
    window.fbq?.("consent", "revoke");
  }
}

function removeAnalyticsRuntime(): void {
  document.querySelectorAll("script[data-natalya-analytics]").forEach((script) => script.remove());
  delete window.gtag;
  delete window.dataLayer;
  delete window.fbq;
  removeAnalyticsCookies();
}

function installGoogleAnalytics(measurementId: string): void {
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = (...args: unknown[]) => {
    window.dataLayer?.push(args);
  };

  setGoogleAnalyticsDisabled(measurementId, false);
  window.gtag("consent", "update", grantedGoogleConsent);
  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    anonymize_ip: true,
    send_page_view: false,
  });

  const script = document.createElement("script");
  script.async = true;
  script.dataset.natalyaAnalytics = "ga4";
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.append(script);
}

function installMetaPixel(pixelId: string): void {
  const pixel = ((...args: unknown[]) => {
    if (pixel.callMethod) {
      pixel.callMethod(...args);
      return;
    }

    pixel.queue.push(args);
  }) as MetaPixel;

  pixel.loaded = true;
  pixel.push = pixel;
  pixel.queue = [];
  pixel.version = "2.0";
  window.fbq = pixel;

  window.fbq("consent", "grant");
  window.fbq("init", pixelId);

  const script = document.createElement("script");
  script.async = true;
  script.dataset.natalyaAnalytics = "meta";
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.append(script);
}

function trackPageView(routeKey: string): boolean {
  let sent = false;

  if (window.gtag) {
    window.gtag("event", "page_view", {
      page_location: `${window.location.origin}${routeKey}`,
      page_path: routeKey,
      page_title: document.title,
    });
    sent = true;
  }

  if (window.fbq) {
    window.fbq("track", "PageView");
    sent = true;
  }

  return sent;
}

export function ConsentAnalytics({
  gaMeasurementId = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID,
  metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID,
}: ConsentAnalyticsProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const consent = useSyncExternalStore(
    subscribeToAnalyticsConsent,
    getAnalyticsConsent,
    getServerAnalyticsConsentSnapshot,
  );
  const lastTrackedPageRef = useRef<string | null>(null);
  const validGaMeasurementId = getValidGaMeasurementId(gaMeasurementId);
  const validMetaPixelId = getValidMetaPixelId(metaPixelId);
  const serializedSearchParams = searchParams.toString();
  const routeKey = serializedSearchParams ? `${pathname}?${serializedSearchParams}` : pathname;
  const runtimeKey = `${validGaMeasurementId ?? "no-ga"}:${validMetaPixelId ?? "no-meta"}`;

  useEffect(() => {
    if (consent !== "accepted") {
      withdrawAnalyticsConsent(validGaMeasurementId, validMetaPixelId);
      removeAnalyticsRuntime();
      return;
    }

    if (validGaMeasurementId) {
      installGoogleAnalytics(validGaMeasurementId);
    }

    if (validMetaPixelId) {
      installMetaPixel(validMetaPixelId);
    }

    return () => {
      withdrawAnalyticsConsent(validGaMeasurementId, validMetaPixelId);
      removeAnalyticsRuntime();
    };
  }, [consent, validGaMeasurementId, validMetaPixelId]);

  useEffect(() => {
    if (consent !== "accepted") {
      lastTrackedPageRef.current = null;
      return;
    }

    const dedupeKey = `${runtimeKey}:${routeKey}`;

    if (lastTrackedPageRef.current === dedupeKey) {
      return;
    }

    if (trackPageView(routeKey)) {
      lastTrackedPageRef.current = dedupeKey;
    }
  }, [consent, routeKey, runtimeKey]);

  return null;
}
