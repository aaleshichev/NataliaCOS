"use client";

import { useId, useState } from "react";

import type { CommerceDetailCopy } from "@/content/commerce-detail";

import { useCart } from "./cart-provider";

export type AddToCartCopy = Pick<
  CommerceDetailCopy,
  "addToCart" | "addedToCart" | "quantityLabel" | "unavailable"
>;

export function AddToCartButton({
  copy,
  compactOnMobile = false,
  handle,
  unavailable,
  variantId,
}: {
  copy: AddToCartCopy;
  compactOnMobile?: boolean;
  handle: string;
  unavailable: boolean;
  variantId: string;
}) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState("");
  const statusId = useId();

  return (
    <div
      className={
        compactOnMobile
          ? "grid grid-cols-[auto_minmax(0,1fr)] items-end gap-2 lg:grid-cols-1 lg:items-stretch lg:gap-3"
          : "grid gap-3"
      }
      data-testid="add-to-cart"
    >
      <label
        className={
          compactOnMobile
            ? "grid gap-1 text-sm font-semibold lg:gap-2"
            : "grid gap-2 text-sm font-semibold"
        }
        htmlFor={`${statusId}-quantity`}
      >
        <span className={compactOnMobile ? "sr-only lg:not-sr-only" : undefined}>
          {copy.quantityLabel}
        </span>
        <select
          className={`${compactOnMobile ? "w-16 lg:w-24" : "w-24"} min-h-11 rounded-xl border border-brand-ink/20 bg-brand-white px-3`}
          disabled={unavailable}
          id={`${statusId}-quantity`}
          onChange={(event) => setQuantity(Number(event.target.value))}
          value={quantity}
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <button
        className="min-h-12 rounded-full bg-brand-turquoise-strong px-6 py-3 font-bold text-brand-white transition hover:bg-brand-ink disabled:cursor-not-allowed disabled:bg-brand-ink/40"
        disabled={unavailable}
        onClick={() => {
          addItem({ handle, variantId }, quantity);
          setStatus(copy.addedToCart);
        }}
        type="button"
      >
        {unavailable ? copy.unavailable : copy.addToCart}
      </button>
      <p
        aria-live="polite"
        className={
          compactOnMobile
            ? "sr-only lg:not-sr-only lg:min-h-6 lg:text-sm lg:font-semibold lg:text-brand-turquoise-strong"
            : "min-h-6 text-sm font-semibold text-brand-turquoise-strong"
        }
        id={statusId}
      >
        {status}
      </p>
    </div>
  );
}
