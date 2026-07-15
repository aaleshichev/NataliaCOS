import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { FromNatalyaBlock } from "@/components/from-natalya";
import type { FromNatalyaBlockData } from "@/components/from-natalya";
import {
  getServiceCopy,
  getStorefrontCopy,
  isServiceSlug,
  isStorefrontLocale,
  serviceSlugs,
} from "@/content/storefront";
import { ServiceDetailPageContent } from "@/features/services/service-detail-page-content";
import { getFromNatalyaLabels } from "@/lib/from-natalya-labels";
import { localizedAlternates } from "@/lib/localized-metadata";

type ServicePageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isStorefrontLocale(locale) || !isServiceSlug(slug)) {
    return {};
  }

  const service = getServiceCopy(locale, slug);

  return {
    title: `${service.name} — Natalya Milner`,
    description: service.summary,
    alternates: localizedAlternates(locale, `/services/${slug}`),
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { locale, slug } = await params;

  if (!isStorefrontLocale(locale) || !isServiceSlug(slug)) {
    notFound();
  }

  setRequestLocale(locale);
  const copy = getStorefrontCopy(locale);
  const hebrewCopy = getStorefrontCopy("he");
  const russianCopy = getStorefrontCopy("ru");
  const labels = await getFromNatalyaLabels(locale, "service");
  const envKey = `NATALYA_SERVICE_VIDEO_${slug.toUpperCase()}_EMBED_URL`;
  const personalNote: FromNatalyaBlockData = {
    _type: "fromNatalyaBlock",
    internalTitle: `Stage 1 service note: ${slug}`,
    placement: "service",
    media: {
      kind: "video",
      durationSeconds: 30,
      poster: {
        alt: {
          he: hebrewCopy.shared.fromNatalyaMediaPending,
          ru: russianCopy.shared.fromNatalyaMediaPending,
        },
      },
    },
    text: {
      he: hebrewCopy.services[slug].personalNote,
      ru: russianCopy.services[slug].personalNote,
    },
  };

  return (
    <ServiceDetailPageContent
      locale={locale}
      service={copy.services[slug]}
      shared={copy.shared}
      videoEmbedUrl={process.env[envKey]}
      fromNatalyaBlock={<FromNatalyaBlock block={personalNote} labels={labels} locale={locale} />}
    />
  );
}
