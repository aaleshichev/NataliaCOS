import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { getStorefrontCopy, isServiceSlug, isStorefrontLocale } from "@/content/storefront";
import { ContactPageContent } from "@/features/contact/contact-page-content";
import { getBookingServiceRule } from "@/lib/booking/config";
import { getBookingProviderMode } from "@/lib/booking/provider";
import { getBookingDateBounds } from "@/lib/booking/time-zone";
import { bookingServiceIds } from "@/lib/booking/types";
import { getContactRuntimeConfig } from "@/lib/contact-config";
import { localizedAlternates } from "@/lib/localized-metadata";
import { getPublishedSeoSiteSettings } from "@/lib/sanity/site-settings";
import { getPublishedContactOverrides } from "@/lib/seo/site-settings-data";

type ContactPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string | string[] }>;
};

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    return {};
  }

  const copy = getStorefrontCopy(locale);

  return {
    title: `${copy.contact.title} — Natalya Milner`,
    description: copy.contact.introduction,
    alternates: localizedAlternates(locale, "/contact"),
  };
}

export default async function ContactPage({ params, searchParams }: ContactPageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);

  if (!isStorefrontLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const copy = getStorefrontCopy(locale);
  const [booking, seoSettings] = await Promise.all([
    getTranslations({ locale, namespace: "Booking" }),
    getPublishedSeoSiteSettings(),
  ]);
  const runtime = {
    ...getContactRuntimeConfig(),
    ...getPublishedContactOverrides(seoSettings, locale),
  };
  const serviceSlug = typeof query.service === "string" ? query.service : undefined;
  const selectedService =
    serviceSlug && isServiceSlug(serviceSlug) ? copy.services[serviceSlug] : undefined;
  const dateBounds = getBookingDateBounds();

  return (
    <ContactPageContent
      locale={locale}
      copy={copy}
      runtime={runtime}
      booking={{
        copy: {
          bookingFailed: booking("bookingFailed"),
          commentHint: booking("commentHint"),
          commentLabel: booking("commentLabel"),
          conflictError: booking("conflictError"),
          dateLabel: booking("dateLabel"),
          description: copy.contact.bookingBody,
          disclosure: booking("disclosure"),
          honeypotLabel: booking("honeypotLabel"),
          invalidError: booking("invalidError"),
          locationLabel: booking("locationLabel"),
          mockDescription: booking("mockDescription"),
          mockTitle: booking("mockTitle"),
          nameLabel: booking("nameLabel"),
          noSlots: booking("noSlots"),
          phoneLabel: booking("phoneLabel"),
          privacyLabel: booking("privacyLabel"),
          privacyPrefix: booking("privacyPrefix"),
          privacySuffix: booking("privacySuffix"),
          providerUnavailable: booking("providerUnavailable"),
          rateLimitError: booking("rateLimitError"),
          requiredHint: booking("requiredHint"),
          selectService: booking("selectService"),
          serviceLabel: booking("serviceLabel"),
          slotLegend: booking("slotLegend"),
          slotsError: booking("slotsError"),
          slotsLoading: booking("slotsLoading"),
          slotsReady: booking("slotsReady", { count: "{count}" }),
          submitLabel: booking("submitLabel"),
          submittingLabel: booking("submittingLabel"),
          successDescription: booking("successDescription"),
          successServiceLabel: booking("successServiceLabel"),
          successTimeLabel: booking("successTimeLabel"),
          successTitle: booking("successTitle"),
          thankYouLabel: booking("thankYouLabel"),
          title: copy.contact.bookingTitle,
        },
        initialServiceId: selectedService?.slug,
        maximumDate: dateBounds.maximumDate,
        minimumDate: dateBounds.minimumDate,
        privacyHref: `/${locale}/legal/privacy`,
        providerMode: getBookingProviderMode(),
        services: bookingServiceIds.map((id) => ({
          durationMinutes: getBookingServiceRule(id).durationMinutes,
          id,
          name: copy.services[id].name,
        })),
      }}
    />
  );
}
