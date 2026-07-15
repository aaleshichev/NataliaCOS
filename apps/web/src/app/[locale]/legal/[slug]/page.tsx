import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { isStorefrontLocale } from "@/content/storefront";
import { getLegalDraft, isLegalSlug, legalSlugs } from "@/content/legal";
import { LegalPageContent } from "@/features/legal/legal-page-content";
import { localizedAlternates } from "@/lib/localized-metadata";

type LegalPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return ["he", "ru"].flatMap((locale) => legalSlugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: LegalPageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isStorefrontLocale(locale) || !isLegalSlug(slug)) {
    return {};
  }

  const copy = getLegalDraft(locale, slug);
  return {
    alternates: localizedAlternates(locale, `/legal/${slug}`),
    description: copy.introduction,
    robots: { follow: false, index: false },
    title: `${copy.title} — Natalya Milner`,
  };
}

export default async function LegalPage({ params }: LegalPageProps) {
  const { locale, slug } = await params;

  if (!isStorefrontLocale(locale) || !isLegalSlug(slug)) {
    notFound();
  }

  setRequestLocale(locale);
  return <LegalPageContent copy={getLegalDraft(locale, slug)} locale={locale} />;
}
