import { getTranslations, setRequestLocale } from "next-intl/server";

type HomePageProps = {
  params: Promise<{ locale: "he" | "ru" }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("HomePage");

  return (
    <main className="bg-brand-pink/40 flex min-h-[calc(100vh-5rem)] items-center justify-center py-section ps-page pe-page text-center">
      <div className="max-w-xl">
        <h1 className="text-display text-brand-ink">{t("title")}</h1>
        <p className="text-body-lg text-brand-ink-muted mt-content">{t("description")}</p>
      </div>
    </main>
  );
}
