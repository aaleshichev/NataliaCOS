import { getTranslations, setRequestLocale } from "next-intl/server";

type HomePageProps = {
  params: Promise<{ locale: "he" | "ru" }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("HomePage");

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center ps-6 pe-6 text-center">
      <div className="max-w-xl">
        <h1 className="text-4xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-4 text-lg text-foreground/70">{t("description")}</p>
      </div>
    </main>
  );
}
