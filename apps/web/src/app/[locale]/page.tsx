import { getTranslations, setRequestLocale } from "next-intl/server";

import { FromNatalyaBlock } from "@/components/from-natalya";
import type {
  FromNatalyaBlockData,
  FromNatalyaLabels,
  LocalizedValue,
} from "@/components/from-natalya";

type HomePageProps = {
  params: Promise<{ locale: "he" | "ru" }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, fromNatalya, fromNatalyaHe, fromNatalyaRu] = await Promise.all([
    getTranslations("HomePage"),
    getTranslations("FromNatalya"),
    getTranslations({ locale: "he", namespace: "FromNatalya" }),
    getTranslations({ locale: "ru", namespace: "FromNatalya" }),
  ]);

  const localized = (key: string): LocalizedValue<string> => ({
    he: fromNatalyaHe(key),
    ru: fromNatalyaRu(key),
  });

  const labels: FromNatalyaLabels = {
    eyebrow: fromNatalya("contexts.hero.eyebrow"),
    name: fromNatalya("name"),
    role: fromNatalya("role"),
    portraitPlaceholder: fromNatalya("portraitPlaceholder"),
    placeholderBadge: fromNatalya("placeholderBadge"),
    signaturePlaceholder: fromNatalya("signaturePlaceholder"),
    playVideo: fromNatalya("playVideo"),
    closeVideo: fromNatalya("closeVideo"),
    videoTitle: fromNatalya("videoTitle"),
    videoPlaceholder: fromNatalya("videoPlaceholder"),
    captionSlot: fromNatalya("captionSlot"),
    videoFallback: fromNatalya("videoFallback"),
  };

  const personalIntro: FromNatalyaBlockData = {
    _type: "fromNatalyaBlock",
    internalTitle: "Stage 1 home preview",
    placement: "hero",
    media: {
      kind: "video",
      durationSeconds: 30,
      poster: {
        alt: localized("portraitPlaceholder"),
      },
    },
    text: localized("contexts.hero.message"),
  };

  return (
    <main className="relative isolate overflow-hidden bg-brand-white">
      <section className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center bg-brand-pink/35 py-section ps-page pe-page text-center">
        <div
          aria-hidden="true"
          className="absolute -top-28 start-[8%] -z-10 size-72 rounded-full bg-brand-white/80 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -end-24 bottom-0 -z-10 size-80 rounded-full bg-brand-turquoise/15 blur-3xl"
        />

        <div className="w-full max-w-3xl rounded-[2.5rem] border border-brand-white/80 bg-brand-white/70 px-6 py-14 shadow-[0_2rem_6rem_rgba(31,51,49,0.08)] backdrop-blur-sm sm:px-12 sm:py-20">
          <p className="text-caption font-semibold tracking-[0.22em] text-brand-turquoise-strong uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="mt-cluster text-display text-brand-ink">{t("title")}</h1>
          <p className="mx-auto mt-content max-w-2xl text-body-lg text-brand-ink-muted">
            {t("description")}
          </p>

          <div className="mx-auto mt-content grid max-w-xl gap-cluster sm:grid-cols-2">
            <p className="rounded-full bg-brand-gray px-5 py-3 text-caption font-medium text-brand-ink">
              {t("developmentNote")}
            </p>
            <p className="rounded-full bg-brand-turquoise/15 px-5 py-3 text-caption font-medium text-brand-turquoise-strong">
              {t("shopStatus")}
            </p>
          </div>
        </div>
      </section>

      <section className="py-section ps-page pe-page">
        <FromNatalyaBlock
          block={personalIntro}
          className="mx-auto max-w-4xl"
          labels={labels}
          locale={locale}
        />
      </section>
    </main>
  );
}
