import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { TestCatalogBanner } from "@/components/commerce/test-catalog-banner";
import { getCommerceCopy } from "@/content/commerce";
import { getCommerceDetailCopy } from "@/content/commerce-detail";
import { isStorefrontLocale } from "@/content/storefront";
import { getCommerceStoreAdapter } from "@/lib/commerce";
import { commercePageMetadata } from "@/lib/commerce/page-metadata";

type ShopPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ShopPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) return {};
  const adapter = getCommerceStoreAdapter();
  if (!adapter) {
    const copy = getCommerceCopy(locale);
    return commercePageMetadata({
      adapter,
      description: copy.homeIntro,
      locale,
      path: "/shop",
      title: copy.homeTitle,
    });
  }
  try {
    const catalog = await adapter.getCatalog(locale);
    const copy = getCommerceCopy(locale, catalog.testCatalog ? "test" : "live");
    return commercePageMetadata({
      adapter,
      description: copy.homeIntro,
      locale,
      path: "/shop",
      testCatalog: catalog.testCatalog,
      title: copy.homeTitle,
    });
  } catch {
    const copy = getCommerceCopy(locale);
    return commercePageMetadata({
      adapter,
      description: copy.homeIntro,
      locale,
      path: "/shop",
      testCatalog: true,
      title: copy.homeTitle,
    });
  }
}

export default async function ShopPage({ params }: ShopPageProps) {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) notFound();

  const disabledCopy = getCommerceCopy(locale);
  const adapter = getCommerceStoreAdapter();

  if (!adapter) {
    return (
      <main
        data-fragment-focus
        id="main-content"
        className="flex-1 bg-brand-gray ps-page pe-page py-section"
        tabIndex={-1}
      >
        <section className="mx-auto max-w-3xl rounded-[2.5rem] bg-brand-white p-8 text-start shadow-[0_1.5rem_5rem_rgba(31,51,49,0.08)] sm:p-12">
          <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
            {disabledCopy.disabledEyebrow}
          </p>
          <h1 className="mt-4 text-heading text-brand-ink">{disabledCopy.disabledTitle}</h1>
          <p className="mt-6 text-body-lg text-brand-ink-muted">{disabledCopy.disabledBody}</p>
          <Link
            className="mt-8 inline-flex min-h-11 items-center rounded-full bg-brand-ink px-6 py-3 font-semibold text-brand-white"
            href={`/${locale}/services`}
          >
            {disabledCopy.disabledAction}
          </Link>
        </section>
      </main>
    );
  }

  const catalog = await adapter.getCatalog(locale);
  const catalogState = catalog.testCatalog ? "test" : "live";
  const copy = getCommerceCopy(locale, catalogState);
  const detail = getCommerceDetailCopy(locale, catalogState);
  const hasGiftCard = catalog.products.some(
    (product) => product.metadata.productKind === "gift-card",
  );
  const axes = [
    { label: copy.brandAxis, axis: "brand" as const },
    { label: copy.concernAxis, axis: "concern" as const },
    { label: copy.bundlesAxis, axis: "collection" as const },
  ];

  return (
    <main data-fragment-focus id="main-content" className="flex-1 bg-brand-gray" tabIndex={-1}>
      {catalog.testCatalog ? <TestCatalogBanner copy={copy} /> : null}
      <section className="mx-auto grid w-full max-w-[90rem] items-center gap-10 ps-page pe-page py-section lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
        <div className="text-start">
          <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
            {copy.homeEyebrow}
          </p>
          <h1 className="mt-4 max-w-4xl text-display text-brand-ink">{copy.homeTitle}</h1>
          <p className="mt-6 max-w-2xl text-body-lg text-brand-ink-muted">{copy.homeIntro}</p>
        </div>
        <figure className="overflow-hidden rounded-[2.5rem] bg-brand-pink shadow-[0_1.5rem_5rem_rgba(31,51,49,0.12)]">
          <Image
            alt={copy.editorialAlt}
            className="aspect-[4/3] w-full object-cover"
            height={960}
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            src="/photos/natalya-product-consultation.webp"
            width={1280}
          />
          <figcaption className="px-6 py-4 text-sm text-brand-ink-muted">
            {copy.editorialCaption}
          </figcaption>
        </figure>
      </section>

      <section
        className="mx-auto w-full max-w-[90rem] ps-page pe-page pb-section"
        aria-label={copy.homeTitle}
      >
        <div className="grid gap-10 lg:grid-cols-3">
          {axes.map(({ axis, label }) => {
            const categories = catalog.categories.filter((category) => category.axis === axis);
            return (
              <section key={axis} className="rounded-[2rem] bg-brand-white p-6 sm:p-8">
                <h2 className="text-2xl font-semibold text-brand-ink">{label}</h2>
                <ul className="mt-6 grid gap-3">
                  {categories.map((category) => (
                    <li key={category.slug}>
                      <Link
                        className="flex min-h-11 items-center justify-between gap-4 rounded-2xl border border-brand-ink/10 px-4 py-3 font-semibold transition hover:border-brand-turquoise hover:bg-brand-pink/50"
                        href={`/${locale}/shop/category/${category.axis}/${category.slug}`}
                      >
                        <span>{category.title[locale]}</span>
                        <span aria-hidden="true">{locale === "he" ? "←" : "→"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        {hasGiftCard ? (
          <article className="mt-10 rounded-[2rem] bg-brand-pink p-6 text-start sm:p-8">
            <h2 className="text-2xl font-semibold">{detail.giftTitle}</h2>
            <p className="mt-3 max-w-3xl text-brand-ink-muted">{detail.giftIntro}</p>
            <Link
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-brand-ink px-6 py-3 font-semibold text-brand-white"
              href={`/${locale}/shop/gift-card`}
            >
              {detail.giftOpenProduct}
            </Link>
          </article>
        ) : null}
      </section>
    </main>
  );
}
