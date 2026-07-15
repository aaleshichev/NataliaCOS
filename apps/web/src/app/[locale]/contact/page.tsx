import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { getStorefrontCopy, isServiceSlug, isStorefrontLocale } from "@/content/storefront";
import { ContactPageContent } from "@/features/contact/contact-page-content";
import { getContactRuntimeConfig } from "@/lib/contact-config";
import { localizedAlternates } from "@/lib/localized-metadata";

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
  const booking = await getTranslations({ locale, namespace: "Booking" });
  const serviceSlug = typeof query.service === "string" ? query.service : undefined;
  const selectedService =
    serviceSlug && isServiceSlug(serviceSlug) ? copy.services[serviceSlug] : undefined;

  return (
    <ContactPageContent
      locale={locale}
      copy={copy}
      runtime={getContactRuntimeConfig()}
      bookingCopy={{
        title: copy.contact.bookingTitle,
        description: copy.contact.bookingBody,
        fallbackDescription: booking("fallbackDescription"),
        fallbackLabel: booking("fallbackLabel"),
        fallbackTitle: booking("fallbackTitle"),
        iframeTitle: booking("iframeTitle"),
        loadLabel: booking("loadLabel"),
        loadingLabel: booking("loadingLabel"),
        locationLabel: booking("locationLabel"),
        selectedServiceLabel: booking("selectedServiceLabel"),
      }}
      selectedService={
        selectedService ? { name: selectedService.name, slug: selectedService.slug } : undefined
      }
    />
  );
}
