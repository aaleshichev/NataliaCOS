import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { FromNatalyaBlock } from "@/components/from-natalya";
import type { FromNatalyaBlockData } from "@/components/from-natalya";
import { getLegalNavigationCopy } from "@/content/legal";
import { getStorefrontCopy, isServiceSlug, isStorefrontLocale } from "@/content/storefront";
import { getBookingProviderMode } from "@/lib/booking/provider";
import { getFromNatalyaLabels } from "@/lib/from-natalya-labels";
import { localizedAlternates } from "@/lib/localized-metadata";

type BookingThankYouPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string | string[] }>;
};

export async function generateMetadata({ params }: BookingThankYouPageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "BookingThankYou" });
  return {
    alternates: localizedAlternates(locale, "/booking/thank-you"),
    description: t("description"),
    robots: { follow: false, index: false },
    title: `${t("title")} — Natalya Milner`,
  };
}

export default async function BookingThankYouPage({
  params,
  searchParams,
}: BookingThankYouPageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);

  if (!isStorefrontLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const [thankYou, booking, labels, hebrewPersonal, russianPersonal] = await Promise.all([
    getTranslations({ locale, namespace: "BookingThankYou" }),
    getTranslations({ locale, namespace: "Booking" }),
    getFromNatalyaLabels(locale, "thankYou"),
    getTranslations({ locale: "he", namespace: "FromNatalya" }),
    getTranslations({ locale: "ru", namespace: "FromNatalya" }),
  ]);
  const copy = getStorefrontCopy(locale);
  const serviceSlug = typeof query.service === "string" ? query.service : undefined;
  const selectedService =
    serviceSlug && isServiceSlug(serviceSlug) ? copy.services[serviceSlug] : null;
  const rawBringItems: unknown = thankYou.raw("bringItems");
  const bringItems = Array.isArray(rawBringItems)
    ? rawBringItems.filter((item): item is string => typeof item === "string")
    : [];
  const hebrewCopy = getStorefrontCopy("he");
  const russianCopy = getStorefrontCopy("ru");
  const personalNote: FromNatalyaBlockData = {
    _type: "fromNatalyaBlock",
    internalTitle: "Stage 1 booking thank-you",
    media: {
      kind: "photo",
      photo: {
        alt: {
          he: hebrewCopy.shared.fromNatalyaMediaPending,
          ru: russianCopy.shared.fromNatalyaMediaPending,
        },
      },
    },
    placement: "thankYou",
    text: {
      he: hebrewPersonal("contexts.thankYou.message"),
      ru: russianPersonal("contexts.thankYou.message"),
    },
  };
  const providerMode = getBookingProviderMode();
  const legalCopy = getLegalNavigationCopy(locale);

  return (
    <main data-fragment-focus id="main-content" tabIndex={-1}>
      <section className="bg-brand-pink/40 ps-page pe-page py-section">
        <div className="mx-auto max-w-4xl text-start">
          <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
            {thankYou("eyebrow")}
          </p>
          <h1 className="mt-cluster text-display text-brand-ink text-balance">
            {thankYou("title")}
          </h1>
          <p className="mt-content max-w-3xl text-body-lg text-brand-ink-muted">
            {thankYou("description")}
          </p>
          {selectedService ? (
            <p className="mt-6 w-fit rounded-full border border-brand-turquoise-strong/25 bg-brand-white px-5 py-3 text-sm text-brand-ink">
              <span className="text-brand-ink-muted">{thankYou("selectedServiceLabel")}: </span>
              <strong>{selectedService.name}</strong>
            </p>
          ) : null}
          {providerMode === "mock" ? (
            <div className="mt-6 rounded-2xl border border-brand-turquoise-strong/30 bg-brand-white/80 p-4">
              <h2 className="font-semibold text-brand-ink">{booking("mockTitle")}</h2>
              <p className="mt-1 text-sm leading-6 text-brand-ink-muted">
                {booking("mockDescription")}
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="ps-page pe-page py-section">
        <div className="mx-auto grid max-w-[90rem] items-start gap-content lg:grid-cols-[0.8fr_1.2fr]">
          <div className="rounded-[2rem] bg-brand-gray p-6 text-start sm:p-8">
            <h2 className="text-heading text-brand-ink">{thankYou("bringTitle")}</h2>
            <ul className="mt-content grid gap-4">
              {bringItems.map((item) => (
                <li className="flex gap-3 leading-7 text-brand-ink-muted" key={item}>
                  <span
                    aria-hidden="true"
                    className="mt-2 size-2 shrink-0 rounded-full bg-brand-turquoise-strong"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-turquoise-strong px-6 py-3 font-semibold text-brand-white hover:bg-brand-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
                href={`/${locale}`}
              >
                {thankYou("homeLabel")}
              </Link>
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-brand-ink/20 px-6 py-3 font-semibold text-brand-ink hover:border-brand-turquoise-strong focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
                href={`/${locale}/contact#contact-details`}
              >
                {thankYou("contactLabel")}
              </Link>
              <Link
                className="inline-flex min-h-11 items-center justify-center px-2 py-3 font-semibold text-brand-turquoise-strong underline decoration-brand-turquoise-strong/45 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
                href={`/${locale}/legal/privacy`}
              >
                {legalCopy.privacy}
              </Link>
            </div>
          </div>
          <FromNatalyaBlock block={personalNote} labels={labels} locale={locale} />
        </div>
      </section>
    </main>
  );
}
