import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { FromNatalyaBlock } from "@/components/from-natalya";
import type { FromNatalyaBlockData } from "@/components/from-natalya";
import type { VideoCaptionLink } from "@/components/media/video-facade";
import { JsonLd } from "@/components/seo/json-ld";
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
import { buildFaqPageJsonLd } from "@/lib/seo/structured-data";

type ServicePageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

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
  const captionEnvPrefix = `NATALYA_SERVICE_VIDEO_${slug.toUpperCase()}_CAPTIONS`;
  const videoCaptions = [
    process.env[`${captionEnvPrefix}_HE_URL`]
      ? {
          href: process.env[`${captionEnvPrefix}_HE_URL`],
          label: "עברית",
          lang: "he" as const,
        }
      : null,
    process.env[`${captionEnvPrefix}_RU_URL`]
      ? {
          href: process.env[`${captionEnvPrefix}_RU_URL`],
          label: "Русский",
          lang: "ru" as const,
        }
      : null,
  ].filter((caption): caption is VideoCaptionLink => caption !== null);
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
  const faqJsonLd = buildFaqPageJsonLd({
    faq: copy.services[slug].faq,
    locale,
    path: `/services/${slug}`,
  });

  return (
    <>
      <JsonLd data={faqJsonLd} id="faq-json-ld" />
      <ServiceDetailPageContent
        locale={locale}
        service={copy.services[slug]}
        shared={copy.shared}
        videoCaptions={videoCaptions}
        videoEmbedUrl={process.env[envKey]}
        fromNatalyaBlock={<FromNatalyaBlock block={personalNote} labels={labels} locale={locale} />}
      />
    </>
  );
}
