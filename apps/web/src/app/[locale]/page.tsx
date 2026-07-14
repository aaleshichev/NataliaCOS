import { getTranslations, setRequestLocale } from "next-intl/server";

type HomePageProps = {
  params: Promise<{ locale: "he" | "ru" }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("HomePage");

  return (
    <main className="relative isolate flex min-h-[calc(100vh-5rem)] items-center justify-center overflow-hidden bg-brand-pink/35 py-section ps-page pe-page text-center">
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
    </main>
  );
}
