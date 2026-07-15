"use client";

import Link from "next/link";

import type { CommerceDetailCopy } from "@/content/commerce-detail";
import type { StorefrontLocale } from "@/content/storefront";
import { formatCommerceMoney } from "@/lib/commerce/money";
import type { CommerceCatalog } from "@/lib/commerce/types";

import { ProductVisualPlaceholder } from "./product-visual-placeholder";
import { useCart } from "./cart-provider";

export type CartPageCopy = Pick<
  CommerceDetailCopy,
  | "cartEmpty"
  | "cartTitle"
  | "checkoutAction"
  | "continueShopping"
  | "freeShippingQualified"
  | "freeShippingRemaining"
  | "giftElectronicOnly"
  | "giftLanguage"
  | "giftMessage"
  | "giftMissingPersonalization"
  | "giftRecipientEmail"
  | "giftRecipientName"
  | "giftReturnToForm"
  | "quantityLabel"
  | "remove"
  | "subtotal"
  | "testDelivery"
>;

export function CartPageClient({
  catalog,
  detail,
  locale,
  productImagePending,
}: {
  catalog: CommerceCatalog;
  detail: CartPageCopy;
  locale: StorefrontLocale;
  productImagePending: string;
}) {
  const { giftPersonalizations, hydrated, items, removeItem, updateQuantity } = useCart();
  const lines = items
    .map((line) => {
      const product = catalog.products.find(
        (candidate) =>
          candidate.variantId === line.variantId ||
          candidate.purchaseOptions?.some((option) => option.variantId === line.variantId),
      );
      const purchaseOption = product?.purchaseOptions?.find(
        (option) => option.variantId === line.variantId,
      );
      return product
        ? { ...line, product, unitPrice: purchaseOption?.price ?? product.price, purchaseOption }
        : null;
    })
    .filter((line): line is NonNullable<typeof line> => line !== null);
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice.amount * line.quantity, 0);
  const shippingThreshold = catalog.policy?.freeShippingThreshold.amount ?? 0;
  const shippingRemaining = Math.max(0, shippingThreshold - subtotal);
  const shippingProgress =
    shippingThreshold > 0 ? Math.min(100, Math.round((subtotal / shippingThreshold) * 100)) : 0;
  const hasMissingGiftPersonalization = lines.some(
    (line) =>
      line.product.metadata.productKind === "gift-card" &&
      !giftPersonalizations.some((gift) => gift.variantId === line.variantId),
  );

  if (!hydrated) {
    return (
      <div className="min-h-72 animate-pulse rounded-[2rem] bg-brand-white" aria-hidden="true" />
    );
  }

  if (!lines.length) {
    return (
      <section className="rounded-[2rem] bg-brand-white p-8 text-start sm:p-12">
        <h1 className="text-heading">{detail.cartTitle}</h1>
        <p className="mt-5 text-body-lg text-brand-ink-muted">{detail.cartEmpty}</p>
        <Link
          className="mt-7 inline-flex min-h-11 items-center rounded-full bg-brand-ink px-6 py-3 font-semibold text-brand-white"
          href={`/${locale}/shop`}
        >
          {detail.continueShopping}
        </Link>
      </section>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="rounded-[2rem] bg-brand-white p-5 text-start sm:p-8">
        <h1 className="text-heading">{detail.cartTitle}</h1>
        <ul className="mt-7 divide-y divide-brand-ink/10">
          {lines.map(({ product, purchaseOption, quantity, unitPrice, variantId }) => {
            const giftPersonalization = giftPersonalizations.find(
              (gift) => gift.variantId === variantId,
            );
            const visual = product.visuals[0] ?? {
              id: `${product.handle}-pending`,
              alt: { he: productImagePending, ru: productImagePending },
              treatment: "package" as const,
            };
            return (
              <li className="grid gap-4 py-6 sm:grid-cols-[8rem_minmax(0,1fr)]" key={variantId}>
                <ProductVisualPlaceholder locale={locale} visual={visual} />
                <div>
                  <Link
                    className="text-lg font-semibold underline-offset-4 hover:underline"
                    href={`/${locale}/shop/products/${product.handle}`}
                  >
                    {product.metadata.localizedTitle[locale]}
                  </Link>
                  <p className="mt-2 font-bold">{formatCommerceMoney(unitPrice, locale)}</p>
                  {purchaseOption ? (
                    <p className="mt-1 text-sm text-brand-ink-muted">
                      {purchaseOption.label[locale]}
                    </p>
                  ) : null}
                  {product.metadata.productKind === "gift-card" ? (
                    giftPersonalization ? (
                      <dl className="mt-4 grid gap-2 rounded-2xl bg-brand-gray p-4 text-sm">
                        <div>
                          <dt className="font-semibold">{detail.giftRecipientName}</dt>
                          <dd>{giftPersonalization.recipientName}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold">{detail.giftRecipientEmail}</dt>
                          <dd>
                            <bdi dir="ltr">{giftPersonalization.recipientEmail}</bdi>
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold">{detail.giftMessage}</dt>
                          <dd className="whitespace-pre-wrap">{giftPersonalization.message}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold">{detail.giftLanguage}</dt>
                          <dd>{giftPersonalization.language === "he" ? "עברית" : "Русский"}</dd>
                        </div>
                        <div>
                          <dt className="sr-only">{detail.giftElectronicOnly}</dt>
                          <dd className="font-semibold text-brand-turquoise-strong">
                            {detail.giftElectronicOnly}
                          </dd>
                        </div>
                      </dl>
                    ) : (
                      <div className="mt-4 rounded-2xl border border-amber-700/30 bg-amber-50 p-4 text-sm text-amber-950">
                        <p>{detail.giftMissingPersonalization}</p>
                        <Link
                          className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                          href={`/${locale}/shop/gift-card`}
                        >
                          {detail.giftReturnToForm}
                        </Link>
                      </div>
                    )
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-end gap-4">
                    {product.metadata.productKind === "gift-card" ? (
                      <p className="text-sm font-semibold">{detail.quantityLabel}: 1</p>
                    ) : (
                      <label className="grid gap-1 text-sm font-semibold">
                        {detail.quantityLabel}
                        <select
                          className="min-h-11 rounded-xl border border-brand-ink/20 px-3"
                          onChange={(event) =>
                            updateQuantity(variantId, Number(event.target.value))
                          }
                          value={quantity}
                        >
                          {[1, 2, 3, 4, 5].map((value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <button
                      className="min-h-11 text-sm font-semibold text-brand-ink underline underline-offset-4"
                      onClick={() => removeItem(variantId)}
                      type="button"
                    >
                      {detail.remove}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <aside className="rounded-[2rem] bg-brand-pink p-6 text-start lg:sticky lg:top-6">
        <div className="flex justify-between gap-4 text-lg font-bold">
          <span>{detail.subtotal}</span>
          <span>{formatCommerceMoney({ amount: subtotal, currencyCode: "ils" }, locale)}</span>
        </div>
        <p className="mt-4 text-sm leading-6 text-brand-ink-muted">{detail.testDelivery}</p>
        {catalog.policy ? (
          <div className="mt-5">
            <p className="text-sm font-semibold">
              {shippingRemaining > 0
                ? detail.freeShippingRemaining.replace(
                    "{amount}",
                    formatCommerceMoney({ amount: shippingRemaining, currencyCode: "ils" }, locale),
                  )
                : detail.freeShippingQualified}
            </p>
            <div
              aria-label={
                shippingRemaining > 0 ? detail.freeShippingRemaining : detail.freeShippingQualified
              }
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={shippingProgress}
              className="mt-3 h-3 overflow-hidden rounded-full bg-brand-white"
              role="progressbar"
            >
              <span
                aria-hidden="true"
                className="block h-full rounded-full bg-brand-turquoise-strong transition-[width]"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        ) : null}
        <Link
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brand-turquoise-strong px-5 py-3 text-center font-bold text-brand-white"
          href={
            hasMissingGiftPersonalization ? `/${locale}/shop/gift-card` : `/${locale}/shop/checkout`
          }
        >
          {hasMissingGiftPersonalization ? detail.giftReturnToForm : detail.checkoutAction}
        </Link>
        <Link
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center font-semibold underline underline-offset-4"
          href={`/${locale}/shop`}
        >
          {detail.continueShopping}
        </Link>
      </aside>
    </div>
  );
}
