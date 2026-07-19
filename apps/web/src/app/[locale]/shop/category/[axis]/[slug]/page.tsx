import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { CategoryFilters } from "@/components/commerce/category-filters";
import { ProductCard } from "@/components/commerce/product-card";
import { ProductFromNatalya } from "@/components/commerce/product-from-natalya";
import { TestCatalogBanner } from "@/components/commerce/test-catalog-banner";
import { getCommerceCopy } from "@/content/commerce";
import { isStorefrontLocale } from "@/content/storefront";
import { verifiedPublicContent } from "@/content/verified-content";
import { getCommerceStoreAdapter } from "@/lib/commerce";
import {
  findCommerceCategory,
  isCommerceCategoryAxis,
  productsForCategory,
  readCatalogFilters,
} from "@/lib/commerce/catalog";
import { commercePageMetadata } from "@/lib/commerce/page-metadata";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";

type CategoryPageProps = {
  params: Promise<{ axis: string; locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { axis, locale, slug } = await params;
  if (!isStorefrontLocale(locale) || !isCommerceCategoryAxis(axis)) return {};
  const adapter = getCommerceStoreAdapter();
  if (!adapter) return {};
  const catalog = await adapter.getCatalog(locale);
  const category = findCommerceCategory(catalog, axis, slug);
  if (!category) return {};
  return commercePageMetadata({
    adapter,
    description: category.intro[locale],
    locale,
    path: `/shop/category/${axis}/${encodeURIComponent(slug)}`,
    testCatalog: catalog.testCatalog,
    title: category.title[locale],
  });
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const [{ axis, locale, slug }, rawSearchParams] = await Promise.all([params, searchParams]);
  if (!isStorefrontLocale(locale) || !isCommerceCategoryAxis(axis)) notFound();

  const adapter = getCommerceStoreAdapter();
  if (!adapter) notFound();
  const catalog = await adapter.getCatalog(locale);
  const category = findCommerceCategory(catalog, axis, slug);
  if (!category) notFound();

  const catalogState = catalog.testCatalog ? "test" : "live";
  const copy = getCommerceCopy(locale, catalogState);
  const filters = readCatalogFilters(rawSearchParams);
  const products = productsForCategory(catalog, category, filters);
  const resetPath = `/shop/category/${axis}/${slug}`;
  const whatsappUrl = buildWhatsAppUrl(
    verifiedPublicContent.contact.whatsappPhone,
    copy.askWhatsAppMessage,
  );
  const natalyaText = {
    he: getCommerceCopy("he", catalogState).askBody,
    ru: getCommerceCopy("ru", catalogState).askBody,
  };

  return (
    <main data-fragment-focus id="main-content" className="flex-1 bg-brand-gray" tabIndex={-1}>
      {catalog.testCatalog ? <TestCatalogBanner copy={copy} /> : null}
      <section className="mx-auto grid w-full max-w-[90rem] items-center gap-8 ps-page pe-page py-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:py-16">
        <div className="text-start">
          <p className="text-caption font-semibold tracking-[0.18em] text-brand-turquoise-strong uppercase">
            {axis === "brand"
              ? copy.brandAxis
              : axis === "concern"
                ? copy.concernAxis
                : copy.bundlesAxis}
          </p>
          <h1 className="mt-3 text-heading text-brand-ink">{category.title[locale]}</h1>
          <p className="mt-5 max-w-3xl text-body-lg text-brand-ink-muted">
            {category.intro[locale]}
          </p>
        </div>
        <Image
          alt={copy.editorialAlt}
          className="aspect-[4/3] w-full rounded-[2rem] object-cover"
          height={600}
          preload
          sizes="(min-width: 1024px) 22rem, 100vw"
          src="/photos/natalya-product-consultation.webp"
          width={800}
        />
      </section>

      <section className="mx-auto grid w-full max-w-[90rem] gap-8 ps-page pe-page pb-section md:grid-cols-[16rem_minmax(0,1fr)]">
        <CategoryFilters
          catalog={catalog}
          copy={copy}
          filters={filters}
          locale={locale}
          resetPath={resetPath}
        />
        <div>
          <p aria-live="polite" className="mb-5 text-sm font-semibold text-brand-ink-muted">
            {copy.productCount(products.length)}
          </p>
          {products.length ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard copy={copy} key={product.handle} locale={locale} product={product} />
              ))}
            </div>
          ) : (
            <p className="rounded-[2rem] bg-brand-white p-8 text-brand-ink-muted">
              {copy.noProducts}
            </p>
          )}
        </div>
      </section>
      <section className="mx-auto w-full max-w-[90rem] ps-page pe-page pb-section">
        <ProductFromNatalya locale={locale} text={natalyaText} />
        {whatsappUrl ? (
          <div className="mt-6 text-center">
            <a
              className="inline-flex min-h-12 items-center rounded-full bg-brand-turquoise-strong px-6 py-3 font-bold text-brand-white"
              href={whatsappUrl}
              rel="noreferrer"
              target="_blank"
            >
              {copy.askAction}
            </a>
          </div>
        ) : null}
      </section>
    </main>
  );
}
