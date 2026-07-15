"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { FloatingWhatsApp } from "@/components/contact/floating-whatsapp";
import { serviceSlugs, type ServiceSlug, type StorefrontLocale } from "@/content/storefront";

type WhatsAppMessageKey =
  "about" | "booking" | "contact" | "generic" | "home" | "service" | "services";

export type RouteAwareWhatsAppCopy = {
  label: string;
  messages: Record<WhatsAppMessageKey, string> & {
    serviceWithName: string;
  };
  serviceNames: Record<ServiceSlug, string>;
};

type WhatsAppRouteContext = {
  messageKey: WhatsAppMessageKey;
  pageKey: string;
  serviceSlug?: ServiceSlug;
};

type RouteAwareWhatsAppProps = {
  copy: RouteAwareWhatsAppCopy;
  locale: StorefrontLocale;
  phone?: string;
};

function isServiceSlug(value: string): value is ServiceSlug {
  return serviceSlugs.some((slug) => slug === value);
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

  if (section === "booking") {
    return { messageKey: "booking", pageKey: routeSegments.join(":") };
  }

  return { messageKey: "generic", pageKey: "generic" };
}

export function RouteAwareWhatsApp({ copy, locale, phone }: RouteAwareWhatsAppProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const serviceValues = searchParams.getAll("service");
  const requestedService = serviceValues.length === 1 ? serviceValues[0] : undefined;
  const selectedServiceSlug =
    requestedService && isServiceSlug(requestedService) ? requestedService : undefined;
  const context = getRouteContext(pathname, locale, selectedServiceSlug);
  const message = context.serviceSlug
    ? copy.messages.serviceWithName.split("{service}").join(copy.serviceNames[context.serviceSlug])
    : copy.messages[context.messageKey];

  return (
    <FloatingWhatsApp
      label={copy.label}
      locale={locale}
      message={message}
      pageKey={context.pageKey}
      phone={phone}
    />
  );
}
