"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { FloatingWhatsApp } from "@/components/contact/floating-whatsapp";
import type { StorefrontLocale } from "@/content/storefront";
import {
  getAnalyticsConsent,
  getServerAnalyticsConsentSnapshot,
  subscribeToAnalyticsConsent,
} from "@/lib/privacy/consent";

type ServiceSlug = "acne" | "laser" | "longevity" | "pigmentation";
type WhatsAppMessageKey = "about" | "contact" | "generic" | "home" | "service" | "services";

type WhatsAppRouteContext = {
  messageKey: WhatsAppMessageKey;
  pageKey: string;
  serviceSlug?: ServiceSlug;
};

type RouteAwareWhatsAppProps = {
  locale: StorefrontLocale;
  phone?: string;
};

const serviceNameKeys = {
  acne: "serviceNames.acne",
  laser: "serviceNames.laser",
  longevity: "serviceNames.longevity",
  pigmentation: "serviceNames.pigmentation",
} as const satisfies Record<ServiceSlug, string>;

function isServiceSlug(value: string): value is ServiceSlug {
  return value === "acne" || value === "laser" || value === "longevity" || value === "pigmentation";
}

function getRouteContext(
  pathname: string,
  locale: StorefrontLocale,
  selectedServiceSlug?: ServiceSlug,
): WhatsAppRouteContext {
  const segments = pathname.split("/").filter(Boolean);
  const routeSegments = segments[0] === locale ? segments.slice(1) : segments;
  const [section, detail] = routeSegments;

  if (routeSegments.length === 0) {
    return { messageKey: "home", pageKey: "home" };
  }

  if (routeSegments.length === 2 && section === "services" && detail && isServiceSlug(detail)) {
    return {
      messageKey: "service",
      pageKey: `service:${detail}`,
      serviceSlug: detail,
    };
  }

  if (routeSegments.length === 1 && section === "services") {
    return { messageKey: "services", pageKey: "services" };
  }

  if (routeSegments.length === 1 && section === "about") {
    return { messageKey: "about", pageKey: "about" };
  }

  if (routeSegments.length === 1 && section === "contact" && selectedServiceSlug) {
    return {
      messageKey: "service",
      pageKey: `contact:service:${selectedServiceSlug}`,
      serviceSlug: selectedServiceSlug,
    };
  }

  if (routeSegments.length === 1 && section === "contact") {
    return { messageKey: "contact", pageKey: "contact" };
  }

  return { messageKey: "generic", pageKey: "generic" };
}

export function RouteAwareWhatsApp({ locale, phone }: RouteAwareWhatsAppProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("WhatsApp");
  const consent = useSyncExternalStore(
    subscribeToAnalyticsConsent,
    getAnalyticsConsent,
    getServerAnalyticsConsentSnapshot,
  );
  const serviceValues = searchParams.getAll("service");
  const requestedService = serviceValues.length === 1 ? serviceValues[0] : undefined;
  const selectedServiceSlug =
    requestedService && isServiceSlug(requestedService) ? requestedService : undefined;
  const context = getRouteContext(pathname, locale, selectedServiceSlug);
  const message = context.serviceSlug
    ? t("messages.serviceWithName", {
        service: t(serviceNameKeys[context.serviceSlug]),
      })
    : t(`messages.${context.messageKey}`);

  if (consent === null) {
    return null;
  }

  return (
    <FloatingWhatsApp
      label={t("label")}
      locale={locale}
      message={message}
      pageKey={context.pageKey}
      phone={phone}
    />
  );
}
