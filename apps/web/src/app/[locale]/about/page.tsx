import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { getStorefrontCopy, isStorefrontLocale } from "@/content/storefront";
import { AboutPageContent } from "@/features/about/about-page-content";
import { localizedAlternates } from "@/lib/localized-metadata";

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    return {};
  }

  const copy = getStorefrontCopy(locale);

  return {
    title: `${copy.about.eyebrow} — Natalya Milner`,
    description: copy.about.introduction,
    alternates: localizedAlternates(locale, "/about"),
  };
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <AboutPageContent
      locale={locale}
      journeyVideoEmbedUrl={process.env.NATALYA_JOURNEY_VIDEO_EMBED_URL}
    />
  );
}
