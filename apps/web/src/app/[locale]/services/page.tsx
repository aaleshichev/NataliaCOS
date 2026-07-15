import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { getStorefrontCopy, isStorefrontLocale } from "@/content/storefront";
import { ServiceOverviewPageContent } from "@/features/services/service-overview-page-content";
import { localizedAlternates } from "@/lib/localized-metadata";

type ServicesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ServicesPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    return {};
  }

  const copy = getStorefrontCopy(locale);

  return {
    title: `${copy.shared.servicesEyebrow} — Natalya Milner`,
    description: copy.shared.servicesIntro,
    alternates: localizedAlternates(locale, "/services"),
  };
}

export default async function ServicesPage({ params }: ServicesPageProps) {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return <ServiceOverviewPageContent locale={locale} />;
}
