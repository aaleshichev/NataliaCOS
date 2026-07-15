import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CheckoutForm } from "@/components/commerce/checkout-form";
import { TestCatalogBanner } from "@/components/commerce/test-catalog-banner";
import { getCommerceCopy } from "@/content/commerce";
import { getCommerceDetailCopy } from "@/content/commerce-detail";
import { isStorefrontLocale } from "@/content/storefront";
import { getCommerceStoreAdapter } from "@/lib/commerce";
import { transactionalCommercePageMetadata } from "@/lib/commerce/page-metadata";

type CheckoutPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: CheckoutPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) return {};
  const adapter = getCommerceStoreAdapter();
  const copy = getCommerceDetailCopy(locale, adapter?.mode === "medusa" ? "live" : "test");
  return transactionalCommercePageMetadata({
    description: copy.checkoutIntro,
    title: copy.checkoutTitle,
  });
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) notFound();
  const adapter = getCommerceStoreAdapter();
  if (!adapter) notFound();
  const catalog = await adapter.getCatalog(locale);
  const catalogState = catalog.testCatalog ? "test" : "live";
  const copy = getCommerceCopy(locale, catalogState);
  const detail = getCommerceDetailCopy(locale, adapter.mode === "medusa" ? "live" : catalogState);

  if (adapter.mode === "medusa") {
    return (
      <main data-fragment-focus id="main-content" className="flex-1 bg-brand-gray" tabIndex={-1}>
        {catalog.testCatalog ? <TestCatalogBanner copy={copy} /> : null}
        <section className="mx-auto w-full max-w-3xl ps-page pe-page py-section text-start">
          <div className="rounded-[2.5rem] bg-brand-white p-8 shadow-[0_1.5rem_5rem_rgba(31,51,49,0.08)] sm:p-12">
            <h1 className="text-heading text-brand-ink">{detail.checkoutTitle}</h1>
            <p className="mt-5 text-body-lg text-brand-ink-muted">{detail.checkoutIntro}</p>
            <p className="mt-4 font-semibold text-brand-ink">{detail.checkoutNoCard}</p>
            <Link
              className="mt-8 inline-flex min-h-11 items-center rounded-full bg-brand-ink px-6 py-3 font-semibold text-brand-white"
              href={`/${locale}/shop/cart`}
            >
              {detail.cartTitle}
            </Link>
          </div>
        </section>
      </main>
    );
  }
  const giftVariantIds = catalog.products
    .filter((product) => product.metadata.productKind === "gift-card")
    .flatMap((product) => [
      product.variantId,
      ...(product.purchaseOptions?.map((option) => option.variantId) ?? []),
    ]);

  return (
    <main data-fragment-focus id="main-content" className="flex-1 bg-brand-gray" tabIndex={-1}>
      {catalog.testCatalog ? <TestCatalogBanner copy={copy} /> : null}
      <div className="mx-auto w-full max-w-4xl ps-page pe-page py-section">
        <CheckoutForm
          copy={{
            address1: detail.address1,
            cartEmpty: detail.cartEmpty,
            checkoutError: detail.checkoutError,
            checkoutIntro: detail.checkoutIntro,
            checkoutNoCard: detail.checkoutNoCard,
            checkoutTitle: detail.checkoutTitle,
            city: detail.city,
            continueShopping: detail.continueShopping,
            email: detail.email,
            firstName: detail.firstName,
            giftMissingPersonalization: detail.giftMissingPersonalization,
            giftReturnToForm: detail.giftReturnToForm,
            lastName: detail.lastName,
            phone: detail.phone,
            placeTestOrder: detail.placeTestOrder,
            postalCode: detail.postalCode,
            processing: detail.processing,
            termsLabel: detail.termsLabel,
            termsPrefix: detail.termsPrefix,
            termsSuffix: detail.termsSuffix,
          }}
          giftVariantIds={giftVariantIds}
          locale={locale}
        />
      </div>
    </main>
  );
}
