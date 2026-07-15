import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCartButton } from "@/components/commerce/add-to-cart-button";
import { ProductCard } from "@/components/commerce/product-card";
import { ProductFromNatalya } from "@/components/commerce/product-from-natalya";
import { ProductGallery } from "@/components/commerce/product-gallery";
import { TestCatalogBanner } from "@/components/commerce/test-catalog-banner";
import { VideoFacade } from "@/components/media/video-facade";
import { JsonLd } from "@/components/seo/json-ld";
import { getCommerceCopy } from "@/content/commerce";
import { getCommerceDetailCopy } from "@/content/commerce-detail";
import { isStorefrontLocale } from "@/content/storefront";
import { getCommerceStoreAdapter } from "@/lib/commerce";
import { deriveBundlePricing } from "@/lib/commerce/bundle";
import { findCommerceProduct } from "@/lib/commerce/catalog";
import { formatCommerceMoney } from "@/lib/commerce/money";
import { commercePageMetadata } from "@/lib/commerce/page-metadata";

type ProductPageProps = {
  params: Promise<{ handle: string; locale: string }>;
};

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { handle, locale } = await params;
  if (!isStorefrontLocale(locale)) return {};
  const adapter = getCommerceStoreAdapter();
  if (!adapter) return {};
  const catalog = await adapter.getCatalog(locale);
  const product = findCommerceProduct(catalog, handle);
  if (!product) return {};
  return commercePageMetadata({
    adapter,
    description: product.metadata.localizedSummary[locale],
    testCatalog: catalog.testCatalog,
    title: product.metadata.localizedTitle[locale],
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { handle, locale } = await params;
  if (!isStorefrontLocale(locale)) notFound();
  const adapter = getCommerceStoreAdapter();
  if (!adapter) notFound();
  const catalog = await adapter.getCatalog(locale);
  const product = findCommerceProduct(catalog, handle);
  if (!product) notFound();

  const catalogState = catalog.testCatalog ? "test" : "live";
  const copy = getCommerceCopy(locale, catalogState);
  const detail = getCommerceDetailCopy(locale, catalogState);
  const brand = catalog.categories.find(
    (category) => category.axis === "brand" && category.slug === product.metadata.brand,
  );
  const concerns = catalog.categories.filter(
    (category) =>
      category.axis === "concern" &&
      product.metadata.skinConcernTags.includes(category.slug as never),
  );
  const crossSell = (product.enrichment?.crossSellHandles ?? [])
    .map((crossSellHandle) => findCommerceProduct(catalog, crossSellHandle))
    .filter((candidate): candidate is NonNullable<typeof candidate> => Boolean(candidate));
  const bundle = deriveBundlePricing(catalog, product);
  const title = product.metadata.localizedTitle[locale];
  const summary = product.metadata.localizedSummary[locale];
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    description: summary,
    sku: product.variantId,
    brand: {
      "@type": "Brand",
      name: brand?.title[locale] ?? product.metadata.brand,
    },
    offers: {
      "@type": "Offer",
      availability:
        product.inventory === "in-stock"
          ? "https://schema.org/InStock"
          : product.inventory === "preorder"
            ? "https://schema.org/PreOrder"
            : "https://schema.org/OutOfStock",
      price: product.price.amount.toFixed(2),
      priceCurrency: "ILS",
      url: `/${locale}/shop/products/${product.handle}`,
    },
    additionalProperty: catalog.testCatalog
      ? [{ "@type": "PropertyValue", name: "Catalog status", value: "TEST — not for sale" }]
      : undefined,
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: product.metadata.faq.map((item) => ({
      "@type": "Question",
      name: item.question[locale],
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer[locale],
      },
    })),
  };
  const videoJsonLd = product.enrichment?.video
    ? {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: product.enrichment.video.title[locale],
        description: product.enrichment.whyIRecommend[locale],
        embedUrl: product.enrichment.video.embedUrl,
        thumbnailUrl: product.enrichment.video.posterSrc,
        inLanguage: ["he", "ru"],
      }
    : null;

  return (
    <main
      data-fragment-focus
      id="main-content"
      className="flex-1 bg-brand-gray pb-28 lg:pb-0"
      tabIndex={-1}
    >
      <JsonLd data={productJsonLd} id={`product-${product.id}`} />
      <JsonLd data={faqJsonLd} id={`product-faq-${product.id}`} />
      {videoJsonLd ? <JsonLd data={videoJsonLd} id={`product-video-${product.id}`} /> : null}
      {catalog.testCatalog ? <TestCatalogBanner copy={copy} /> : null}

      <aside
        aria-label={copy.priceLabel}
        className="fixed inset-x-3 bottom-3 z-30 rounded-[1.5rem] border border-brand-ink/10 bg-brand-white p-3 shadow-[0_1rem_3rem_rgba(31,51,49,0.24)] lg:hidden"
        data-testid="mobile-purchase-bar"
      >
        <p className="mb-2 text-sm font-bold text-brand-ink">
          <span className="sr-only">{copy.priceLabel}: </span>
          {formatCommerceMoney(product.price, locale)}
        </p>
        {product.metadata.productKind === "gift-card" ? (
          <Link
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand-turquoise-strong px-6 py-3 text-center font-bold text-brand-white"
            href={`/${locale}/shop/gift-card`}
          >
            {detail.giftConfigureAction}
          </Link>
        ) : (
          <AddToCartButton
            compact
            copy={{
              addToCart: detail.addToCart,
              addedToCart: detail.addedToCart,
              quantityLabel: detail.quantityLabel,
              unavailable: detail.unavailable,
            }}
            handle={product.handle}
            unavailable={product.inventory === "unavailable"}
            variantId={product.variantId}
          />
        )}
      </aside>

      <section className="mx-auto w-full max-w-[90rem] ps-page pe-page py-10 lg:py-section">
        <Link
          className="inline-flex min-h-11 items-center font-semibold text-brand-turquoise-strong underline underline-offset-4"
          href={`/${locale}/shop`}
        >
          ← {detail.backToShop}
        </Link>
        <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.8fr)]">
          <ProductGallery locale={locale} product={product} />
          <div className="text-start lg:sticky lg:top-6">
            {product.metadata.natalyaChoice ? (
              <p className="mb-4 inline-flex rounded-full bg-brand-pink px-4 py-2 text-sm font-bold">
                {copy.natalyaChoice}
              </p>
            ) : null}
            <h1 className="text-heading text-brand-ink">{title}</h1>
            <p className="mt-4 text-body-lg text-brand-ink-muted">{summary}</p>
            <dl className="mt-6 grid gap-3 rounded-[1.5rem] bg-brand-white p-5 text-sm">
              <div className="flex flex-wrap justify-between gap-3">
                <dt className="font-semibold">{detail.brandLabel}</dt>
                <dd>
                  {brand ? (
                    <Link
                      className="underline underline-offset-4"
                      href={`/${locale}/shop/category/brand/${brand.slug}`}
                    >
                      {brand.title[locale]}
                    </Link>
                  ) : (
                    product.metadata.brand
                  )}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-3">
                <dt className="font-semibold">{detail.concernLabel}</dt>
                <dd className="flex flex-wrap justify-end gap-2">
                  {concerns.map((concern) => (
                    <Link
                      className="rounded-full bg-brand-gray px-3 py-1 underline-offset-4 hover:underline"
                      href={`/${locale}/shop/category/concern/${concern.slug}`}
                      key={concern.slug}
                    >
                      {concern.title[locale]}
                    </Link>
                  ))}
                </dd>
              </div>
            </dl>
            <section className="mt-6 rounded-[1.75rem] bg-brand-white p-6">
              <p className="text-2xl font-bold text-brand-ink">
                <span className="sr-only">{copy.priceLabel}: </span>
                {formatCommerceMoney(product.price, locale)}
              </p>
              <p className="mt-2 text-sm font-semibold text-brand-turquoise-strong">
                {copy.inventory[product.inventory]}
              </p>
              <div className="mt-5 hidden lg:block">
                {product.metadata.productKind === "gift-card" ? (
                  <Link
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand-turquoise-strong px-6 py-3 text-center font-bold text-brand-white"
                    href={`/${locale}/shop/gift-card`}
                  >
                    {detail.giftConfigureAction}
                  </Link>
                ) : (
                  <AddToCartButton
                    copy={{
                      addToCart: detail.addToCart,
                      addedToCart: detail.addedToCart,
                      quantityLabel: detail.quantityLabel,
                      unavailable: detail.unavailable,
                    }}
                    handle={product.handle}
                    unavailable={product.inventory === "unavailable"}
                    variantId={product.variantId}
                  />
                )}
              </div>
            </section>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[90rem] gap-8 ps-page pe-page pb-section lg:grid-cols-2">
        <article className="rounded-[2rem] bg-brand-white p-6 text-start sm:p-8">
          <h2 className="text-2xl font-semibold">{detail.forWhomTitle}</h2>
          <p className="mt-4 leading-7 text-brand-ink-muted">{product.metadata.forWhom[locale]}</p>
        </article>
        {bundle ? (
          <article className="rounded-[2rem] bg-brand-pink/60 p-6 text-start sm:p-8">
            <h2 className="text-2xl font-semibold">{detail.bundleTitle}</h2>
            <ul className="mt-5 grid gap-3">
              {bundle.components.map(({ product: component, quantity }) => (
                <li className="flex justify-between gap-4" key={component.handle}>
                  <Link
                    className="font-semibold underline underline-offset-4"
                    href={`/${locale}/shop/products/${component.handle}`}
                  >
                    {component.metadata.localizedTitle[locale]} × {quantity}
                  </Link>
                  <span>
                    {formatCommerceMoney(
                      { amount: component.price.amount * quantity, currencyCode: "ils" },
                      locale,
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-6 grid gap-2 border-t border-brand-ink/15 pt-4">
              <div className="flex justify-between gap-4">
                <dt>{detail.bundleComponentTotal}</dt>
                <dd>{formatCommerceMoney(bundle.componentTotal, locale)}</dd>
              </div>
              <div className="flex justify-between gap-4 font-bold">
                <dt>{detail.bundlePrice}</dt>
                <dd>{formatCommerceMoney(bundle.bundlePrice, locale)}</dd>
              </div>
              {bundle.savings ? (
                <div className="flex justify-between gap-4 text-brand-turquoise-strong">
                  <dt>{detail.bundleSaving}</dt>
                  <dd>{formatCommerceMoney(bundle.savings, locale)}</dd>
                </div>
              ) : (
                <div className="mt-2 text-sm text-brand-ink-muted">{detail.bundleNoSaving}</div>
              )}
            </dl>
          </article>
        ) : null}
      </section>

      {product.enrichment?.video ? (
        <section className="mx-auto w-full max-w-5xl ps-page pe-page pb-section text-start">
          <h2 className="mb-6 text-heading">{detail.videoTitle}</h2>
          <VideoFacade
            captions={product.enrichment.video.captions.map((caption) => ({
              href: caption.href,
              label: caption.label,
              lang: caption.locale,
            }))}
            captionsPlaceholder={detail.videoPending}
            embedUrl={product.enrichment.video.embedUrl}
            placeholderLabel={detail.videoPending}
            playLabel={detail.videoTitle}
            posterAlt={product.enrichment.video.posterAlt[locale]}
            posterSrc={product.enrichment.video.posterSrc}
            title={product.enrichment.video.title[locale]}
          />
        </section>
      ) : null}

      {product.enrichment ? (
        <section className="mx-auto w-full max-w-[90rem] ps-page pe-page pb-section">
          <h2 className="sr-only">{detail.whyTitle}</h2>
          <ProductFromNatalya locale={locale} text={product.enrichment.whyIRecommend} />
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-5xl ps-page pe-page pb-section text-start">
        <div className="grid gap-3">
          {[
            [detail.ingredientsTitle, product.metadata.ingredients[locale]],
            [detail.inciTitle, product.metadata.fullInci[locale]],
            [detail.usageTitle, product.metadata.usage[locale]],
            [detail.contraindicationsTitle, product.metadata.contraindications[locale]],
          ].map(([heading, body], index) => (
            <details
              className="rounded-[1.5rem] bg-brand-white p-5"
              key={heading}
              open={index === 0}
            >
              <summary className="min-h-11 cursor-pointer text-lg font-semibold">{heading}</summary>
              <p className="mt-3 leading-7 text-brand-ink-muted">{body}</p>
            </details>
          ))}
        </div>
        <Link
          className="mt-5 inline-flex min-h-11 items-center font-semibold text-brand-turquoise-strong underline underline-offset-4"
          href={`/${locale}/legal/medical-disclaimer`}
        >
          {detail.medicalDisclaimer}
        </Link>
      </section>

      <section className="mx-auto w-full max-w-5xl ps-page pe-page pb-section text-start">
        <h2 className="text-heading">{detail.faqTitle}</h2>
        <div className="mt-6 grid gap-3">
          {product.metadata.faq.map((item) => (
            <details className="rounded-[1.5rem] bg-brand-white p-5" key={item.question[locale]}>
              <summary className="min-h-11 cursor-pointer font-semibold">
                {item.question[locale]}
              </summary>
              <p className="mt-3 leading-7 text-brand-ink-muted">{item.answer[locale]}</p>
            </details>
          ))}
        </div>
      </section>

      {crossSell.length ? (
        <section className="mx-auto w-full max-w-[90rem] ps-page pe-page pb-section text-start">
          <h2 className="text-heading">{detail.crossSellTitle}</h2>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {crossSell.map((candidate) => (
              <ProductCard copy={copy} key={candidate.handle} locale={locale} product={candidate} />
            ))}
          </div>
        </section>
      ) : null}

      {catalog.policy ? (
        <section className="mx-auto w-full max-w-5xl ps-page pe-page pb-section text-start">
          <article className="rounded-[2rem] border border-brand-ink/10 bg-brand-white p-6 sm:p-8">
            <h2 className="text-2xl font-semibold">{detail.policyTitle}</h2>
            <p className="mt-4 font-semibold text-brand-turquoise-strong">
              {detail.freeShipping(
                formatCommerceMoney(catalog.policy.freeShippingThreshold, locale),
              )}
            </p>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="font-semibold">{detail.deliveryTitle}</h3>
                <p className="mt-2 text-sm leading-6 text-brand-ink-muted">
                  {catalog.policy.delivery[locale]}
                </p>
              </div>
              <div>
                <h3 className="font-semibold">{detail.returnsTitle}</h3>
                <p className="mt-2 text-sm leading-6 text-brand-ink-muted">
                  {catalog.policy.returns[locale]}
                </p>
              </div>
            </div>
            <Link
              className="mt-5 inline-flex min-h-11 items-center font-semibold text-brand-turquoise-strong underline underline-offset-4"
              href={`/${locale}/legal/store-terms`}
            >
              {detail.storeTermsTitle}
            </Link>
          </article>
        </section>
      ) : null}
    </main>
  );
}
