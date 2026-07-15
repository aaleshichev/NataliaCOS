"use client";

import { useState } from "react";

import type { CommerceDetailCopy } from "@/content/commerce-detail";
import type { StorefrontLocale } from "@/content/storefront";
import { formatCommerceMoney } from "@/lib/commerce/money";
import type { CommerceProduct } from "@/lib/commerce/types";

import { useCart } from "./cart-provider";

type GiftCardPurchaseCopy = Pick<
  CommerceDetailCopy,
  | "addToCart"
  | "addedToCart"
  | "giftAmount"
  | "giftElectronicOnly"
  | "giftLanguage"
  | "giftMessage"
  | "giftPersonalizationNote"
  | "giftRecipientEmail"
  | "giftRecipientName"
>;

export function GiftCardPurchase({
  copy,
  locale,
  product,
}: {
  copy: GiftCardPurchaseCopy;
  locale: StorefrontLocale;
  product: CommerceProduct;
}) {
  const options = product.purchaseOptions ?? [];
  const [variantId, setVariantId] = useState(options[0]?.variantId ?? product.variantId);
  const [added, setAdded] = useState(false);
  const { addGiftCard } = useCart();
  const selected = options.find((option) => option.variantId === variantId);

  return (
    <form
      className="grid gap-4 rounded-[1.75rem] bg-brand-white p-5"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const recipientName = String(form.get("recipientName") ?? "").trim();
        const recipientEmail = String(form.get("recipientEmail") ?? "").trim();
        const message = String(form.get("message") ?? "").trim();
        const language = form.get("language") === "he" ? "he" : "ru";
        if (
          !recipientName ||
          recipientName.length > 80 ||
          !recipientEmail.includes("@") ||
          recipientEmail.length > 254 ||
          !message ||
          message.length > 500
        ) {
          setAdded(false);
          return;
        }
        addGiftCard(
          { handle: product.handle, variantId },
          {
            electronicDelivery: true,
            language,
            message,
            recipientEmail,
            recipientName,
            variantId,
          },
        );
        setAdded(true);
      }}
    >
      <label className="grid gap-2 text-sm font-semibold">
        {copy.giftAmount}
        <select
          className="min-h-11 rounded-xl border border-brand-ink/20 px-3"
          onChange={(event) => {
            setVariantId(event.target.value);
            setAdded(false);
          }}
          name="variantId"
          value={variantId}
        >
          {(options.length
            ? options
            : [
                {
                  label: product.metadata.localizedTitle,
                  price: product.price,
                  variantId: product.variantId,
                },
              ]
          ).map((option) => (
            <option key={option.variantId} value={option.variantId}>
              {option.label[locale]} — {formatCommerceMoney(option.price, locale)}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        {copy.giftRecipientName}
        <input
          className="min-h-11 rounded-xl border border-brand-ink/20 px-3"
          maxLength={80}
          name="recipientName"
          required
          type="text"
        />
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        {copy.giftRecipientEmail}
        <input
          autoComplete="off"
          className="min-h-11 rounded-xl border border-brand-ink/20 px-3"
          maxLength={254}
          name="recipientEmail"
          required
          type="email"
        />
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        {copy.giftMessage}
        <textarea
          className="min-h-28 rounded-xl border border-brand-ink/20 p-3"
          maxLength={500}
          name="message"
          required
        />
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        {copy.giftLanguage}
        <select
          className="min-h-11 rounded-xl border border-brand-ink/20 px-3"
          defaultValue={locale}
          name="language"
        >
          <option value="he">עברית</option>
          <option value="ru">Русский</option>
        </select>
      </label>
      {selected ? (
        <p className="text-xl font-bold">{formatCommerceMoney(selected.price, locale)}</p>
      ) : null}
      <p className="text-sm font-semibold text-brand-turquoise-strong">{copy.giftElectronicOnly}</p>
      <p className="text-xs leading-5 text-brand-ink-muted">{copy.giftPersonalizationNote}</p>
      <button
        className="min-h-12 rounded-full bg-brand-turquoise-strong px-5 py-3 font-bold text-brand-white"
        type="submit"
      >
        {copy.addToCart}
      </button>
      <p aria-live="polite" className="min-h-5 text-sm font-semibold">
        {added ? copy.addedToCart : ""}
      </p>
    </form>
  );
}
