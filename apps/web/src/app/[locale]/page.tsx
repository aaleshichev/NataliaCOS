import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { FromNatalyaBlock } from "@/components/from-natalya";
import type { FromNatalyaBlockData } from "@/components/from-natalya";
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
      heroVideoSrc={process.env.NATALYA_HERO_VIDEO_URL}
      heroPosterSrc={process.env.NATALYA_HERO_POSTER_URL}
      fromNatalyaBlock={<FromNatalyaBlock block={personalIntro} labels={labels} locale={locale} />}
    />
  );
}
