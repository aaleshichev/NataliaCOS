import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { QuizExperience } from "@/components/quiz";
import { isStorefrontLocale } from "@/content/storefront";
import { getQuizPageData } from "@/lib/quiz/repository";
import { localizedAlternates } from "@/lib/localized-metadata";

export const dynamic = "force-dynamic";

type QuizPageProps = {
  params: Promise<{ locale: string }>;
};

const metadataCopy = {
  he: {
    title: "שאלון הכוונה — Natalya Milner",
    description: "שאלון הכוונה כללי שאינו אבחון רפואי.",
  },
  ru: {
    title: "Квиз-ориентир — Natalya Milner",
    description: "Общий образовательный ориентир, который не является диагнозом.",
  },
} as const;

export async function generateMetadata({ params }: QuizPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) return {};

  return {
    ...metadataCopy[locale],
    alternates: localizedAlternates(locale, "/quiz"),
    robots: { follow: false, index: false },
  };
}

export default async function QuizPage({ params }: QuizPageProps) {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) notFound();

  setRequestLocale(locale);
  const decision = await getQuizPageData(locale);
  if (decision.status !== "available") notFound();

  return (
    <main
      className="bg-brand-gray/45 outline-none"
      data-fragment-focus
      id="main-content"
      tabIndex={-1}
    >
      <div className="mx-auto w-full max-w-5xl px-page py-section">
        <QuizExperience
          definition={decision.data.definition}
          locale={locale}
          resolvedDestinations={decision.data.resolvedDestinations}
        />
      </div>
    </main>
  );
}
