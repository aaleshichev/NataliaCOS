import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CartPageClient } from "@/components/commerce/cart-page-client";
import { ProductFromNatalya } from "@/components/commerce/product-from-natalya";
import { TestCatalogBanner } from "@/components/commerce/test-catalog-banner";
import { getCommerceCopy } from "@/content/commerce";
import { getCommerceDetailCopy } from "@/content/commerce-detail";
import { isStorefrontLocale } from "@/content/storefront";
import { verifiedPublicContent } from "@/content/verified-content";
import { getCommerceStoreAdapter } from "@/lib/commerce";
import { transactionalCommercePageMetadata } from "@/lib/commerce/page-metadata";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";

type CartPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: CartPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) return {};
  const adapter = getCommerceStoreAdapter();
  const detail = getCommerceDetailCopy(locale, adapter?.mode === "medusa" ? "live" : "test");
  return transactionalCommercePageMetadata({
    description: detail.testDelivery,
    title: detail.cartTitle,
  });
}

export default async function CartPage({ params }: CartPageProps) {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) notFound();
  const adapter = getCommerceStoreAdapter();
  if (!adapter) notFound();
  const catalog = await adapter.getCatalog(locale);
  const catalogState = catalog.testCatalog ? "test" : "live";
  const copy = getCommerceCopy(locale, catalogState);
  const detail = getCommerceDetailCopy(locale, catalogState);
  const whatsappUrl = buildWhatsAppUrl(
    verifiedPublicContent.contact.whatsappPhone,
    detail.cartWhatsAppMessage,
  );
  const natalyaText = {
    he: getCommerceDetailCopy("he", catalogState).cartNatalyaText,
    ru: getCommerceDetailCopy("ru", catalogState).cartNatalyaText,
  };

  return (
    <main data-fragment-focus id="main-content" className="flex-1 bg-brand-gray" tabIndex={-1}>
      {catalog.testCatalog ? <TestCatalogBanner copy={copy} /> : null}
      <div className="mx-auto w-full max-w-[90rem] ps-page pe-page py-section">
        <CartPageClient
          catalog={catalog}
          detail={{
            cartEmpty: detail.cartEmpty,
            cartTitle: detail.cartTitle,
            checkoutAction: detail.checkoutAction,
            continueShopping: detail.continueShopping,
            freeShippingQualified: detail.freeShippingQualified,
            freeShippingRemaining: detail.freeShippingRemaining,
            giftElectronicOnly: detail.giftElectronicOnly,
            giftLanguage: detail.giftLanguage,
            giftMessage: detail.giftMessage,
            giftMissingPersonalization: detail.giftMissingPersonalization,
            giftRecipientEmail: detail.giftRecipientEmail,
            giftRecipientName: detail.giftRecipientName,
            giftReturnToForm: detail.giftReturnToForm,
            quantityLabel: detail.quantityLabel,
            remove: detail.remove,
            subtotal: detail.subtotal,
            testDelivery: detail.testDelivery,
          }}
          locale={locale}
          productImagePending={copy.productImagePending}
        />
        <section className="mt-10">
          <ProductFromNatalya locale={locale} placement="cart" text={natalyaText} />
          {whatsappUrl ? (
            <div className="mt-6 text-center">
              <a
                className="inline-flex min-h-12 items-center rounded-full bg-brand-turquoise-strong px-6 py-3 font-bold text-brand-white"
                href={whatsappUrl}
                rel="noreferrer"
                target="_blank"
              >
                {detail.cartWhatsAppAction}
              </a>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
