import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

import { FromNatalyaBlock, type FromNatalyaBlockData } from "@/components/from-natalya";
import { getStorefrontCopy, isStorefrontLocale } from "@/content/storefront";
import { getFromNatalyaLabels } from "@/lib/from-natalya-labels";

export default async function LocaleNotFound() {
  const requestedLocale = await getLocale();
  const locale = isStorefrontLocale(requestedLocale) ? requestedLocale : "he";
  const [notFound, labels, hebrewPersonal, russianPersonal] = await Promise.all([
    getTranslations({ locale, namespace: "NotFound" }),
    getFromNatalyaLabels(locale, "notFound"),
    getTranslations({ locale: "he", namespace: "FromNatalya" }),
    getTranslations({ locale: "ru", namespace: "FromNatalya" }),
  ]);
  const hebrewCopy = getStorefrontCopy("he");
  const russianCopy = getStorefrontCopy("ru");
  const personalNote: FromNatalyaBlockData = {
    _type: "fromNatalyaBlock",
    internalTitle: "Stage 1 localized not-found page",
    media: {
      kind: "photo",
      photo: {
        alt: {
          he: hebrewCopy.shared.fromNatalyaMediaPending,
          ru: russianCopy.shared.fromNatalyaMediaPending,
        },
      },
    },
    placement: "notFound",
    text: {
      he: hebrewPersonal("contexts.notFound.message"),
      ru: russianPersonal("contexts.notFound.message"),
    },
  };

  return (
    <main data-fragment-focus id="main-content" tabIndex={-1}>
      <section className="bg-brand-pink/40 ps-page pe-page py-section">
        <div className="mx-auto max-w-4xl text-start">
          <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
            <bdi dir="ltr">{notFound("eyebrow")}</bdi>
          </p>
          <h1 className="mt-cluster text-display text-brand-ink text-balance">
            {notFound("title")}
          </h1>
          <p className="mt-content max-w-3xl text-body-lg text-brand-ink-muted">
            {notFound("description")}
          </p>
          <div className="mt-content flex flex-wrap gap-3">
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand-turquoise-strong px-6 py-3 font-semibold text-brand-white transition-colors hover:bg-brand-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
              href={`/${locale}`}
            >
              {notFound("homeLabel")}
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-brand-ink/20 bg-brand-white px-6 py-3 font-semibold text-brand-ink transition-colors hover:border-brand-turquoise-strong hover:text-brand-turquoise-strong focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-turquoise-strong"
              href={`/${locale}/services`}
            >
              {notFound("servicesLabel")}
            </Link>
          </div>
        </div>
      </section>

      <section className="ps-page pe-page py-section">
        <div className="mx-auto max-w-5xl">
          <FromNatalyaBlock block={personalNote} labels={labels} locale={locale} />
        </div>
      </section>
    </main>
  );
}
