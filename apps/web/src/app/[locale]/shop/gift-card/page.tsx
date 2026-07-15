import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { GiftCardPurchase } from "@/components/commerce/gift-card-purchase";
import { ProductVisualPlaceholder } from "@/components/commerce/product-visual-placeholder";
import { TestCatalogBanner } from "@/components/commerce/test-catalog-banner";
import { getCommerceCopy } from "@/content/commerce";
import { getCommerceDetailCopy } from "@/content/commerce-detail";
import { isStorefrontLocale } from "@/content/storefront";
import { getCommerceStoreAdapter } from "@/lib/commerce";
import { transactionalCommercePageMetadata } from "@/lib/commerce/page-metadata";

type GiftCardPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: GiftCardPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) return {};
  const adapter = getCommerceStoreAdapter();
  if (!adapter) return {};
  const detail = getCommerceDetailCopy(locale, adapter.mode === "medusa" ? "live" : "test");
  return transactionalCommercePageMetadata({
    description: detail.giftIntro,
    title: detail.giftTitle,
  });
}

export default async function GiftCardPage({ params }: GiftCardPageProps) {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) notFound();
  const adapter = getCommerceStoreAdapter();
  if (!adapter) notFound();
  const catalog = await adapter.getCatalog(locale);
  const product = catalog.products.find(
    (candidate) => candidate.metadata.productKind === "gift-card",
  );
  if (!product) notFound();
  const catalogState = catalog.testCatalog ? "test" : "live";
  const copy = getCommerceCopy(locale, catalogState);
  const detail = getCommerceDetailCopy(locale, adapter.mode === "medusa" ? "live" : catalogState);
  const visual = product.visuals[0] ?? {
    id: "test-gift-card-pending",
    alt: { he: copy.productImagePending, ru: copy.productImagePending },
    treatment: "package" as const,
  };

  if (adapter.mode === "medusa") {
    return (
      <main data-fragment-focus id="main-content" className="flex-1 bg-brand-gray" tabIndex={-1}>
        {catalog.testCatalog ? <TestCatalogBanner copy={copy} /> : null}
        <section className="mx-auto w-full max-w-3xl ps-page pe-page py-section text-start">
          <div className="rounded-[2.5rem] bg-brand-white p-8 shadow-[0_1.5rem_5rem_rgba(31,51,49,0.08)] sm:p-12">
            <h1 className="text-heading text-brand-ink">{detail.giftTitle}</h1>
            <p className="mt-5 text-body-lg text-brand-ink-muted">{detail.giftIntro}</p>
            <p className="mt-5 rounded-2xl bg-brand-gray p-4 text-sm leading-6 text-brand-ink-muted">
              {detail.giftTestNotice}
            </p>
            <Link
              className="mt-8 inline-flex min-h-11 items-center rounded-full bg-brand-ink px-6 py-3 font-semibold text-brand-white"
              href={`/${locale}/shop`}
            >
              {detail.backToShop}
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main data-fragment-focus id="main-content" className="flex-1 bg-brand-gray" tabIndex={-1}>
      {catalog.testCatalog ? <TestCatalogBanner copy={copy} /> : null}
      <section className="mx-auto grid w-full max-w-5xl items-center gap-10 ps-page pe-page py-section lg:grid-cols-2">
        <div className="text-start">
          <p className="text-caption font-bold tracking-[0.18em] text-brand-turquoise-strong uppercase">
            TEST
          </p>
          <h1 className="mt-4 text-heading">{detail.giftTitle}</h1>
          <p className="mt-5 text-body-lg text-brand-ink-muted">{detail.giftIntro}</p>
          <p className="mt-5 rounded-2xl border border-amber-800/25 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            {detail.giftTestNotice}
          </p>
          <div className="mt-6 max-w-md">
            <GiftCardPurchase
              copy={{
                addToCart: detail.addToCart,
                addedToCart: detail.addedToCart,
                giftAmount: detail.giftAmount,
                giftElectronicOnly: detail.giftElectronicOnly,
                giftLanguage: detail.giftLanguage,
                giftMessage: detail.giftMessage,
                giftPersonalizationNote: detail.giftPersonalizationNote,
                giftRecipientEmail: detail.giftRecipientEmail,
                giftRecipientName: detail.giftRecipientName,
              }}
              locale={locale}
              product={product}
            />
          </div>
          <Link
            className="mt-5 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            href={`/${locale}/shop/products/${product.handle}`}
          >
            {detail.giftOpenProduct}
          </Link>
        </div>
        <div className="rounded-[2.5rem] bg-brand-pink p-6 shadow-[0_1.5rem_5rem_rgba(31,51,49,0.1)]">
          <ProductVisualPlaceholder locale={locale} visual={visual} />
        </div>
      </section>
    </main>
  );
}
