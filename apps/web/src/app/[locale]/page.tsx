import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { FromNatalyaBlock } from "@/components/from-natalya";
import type { FromNatalyaBlockData } from "@/components/from-natalya";
import type { TypeACaptionTrack } from "@/components/media/type-a-hero";
import { getStorefrontCopy, isStorefrontLocale } from "@/content/storefront";
import { HomePageContent } from "@/features/home/home-page-content";
import { getFromNatalyaLabels } from "@/lib/from-natalya-labels";
import { localizedAlternates } from "@/lib/localized-metadata";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    return {};
  }

  const copy = getStorefrontCopy(locale);

  return {
    title: `Natalya Milner — ${copy.home.eyebrow}`,
    description: copy.home.introduction,
    alternates: localizedAlternates(locale, ""),
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const labels = await getFromNatalyaLabels(locale, "hero");
  const hebrewCopy = getStorefrontCopy("he");
  const russianCopy = getStorefrontCopy("ru");
  const heroCaptions = [
    process.env.NATALYA_HERO_CAPTIONS_HE_URL
      ? {
          label: "עברית",
          src: process.env.NATALYA_HERO_CAPTIONS_HE_URL,
          srcLang: "he" as const,
        }
      : null,
    process.env.NATALYA_HERO_CAPTIONS_RU_URL
      ? {
          label: "Русский",
          src: process.env.NATALYA_HERO_CAPTIONS_RU_URL,
          srcLang: "ru" as const,
        }
      : null,
  ].filter((caption): caption is TypeACaptionTrack => caption !== null);

  const personalIntro: FromNatalyaBlockData = {
    _type: "fromNatalyaBlock",
    internalTitle: "Stage 1 home introduction",
    placement: "hero",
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
      he: hebrewCopy.home.personalNote,
      ru: russianCopy.home.personalNote,
    },
  };

  return (
    <HomePageContent
      locale={locale}
      heroCaptions={heroCaptions}
      heroVideoSrc={process.env.NATALYA_HERO_VIDEO_URL}
      heroPosterSrc={process.env.NATALYA_HERO_POSTER_URL}
      fromNatalyaBlock={<FromNatalyaBlock block={personalIntro} labels={labels} locale={locale} />}
    />
  );
}
