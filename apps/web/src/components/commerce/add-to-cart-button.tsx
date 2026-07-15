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
  compact = false,
  handle,
  unavailable,
  variantId,
}: {
  copy: AddToCartCopy;
  compact?: boolean;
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
      className={compact ? "grid grid-cols-[auto_minmax(0,1fr)] items-end gap-2" : "grid gap-3"}
      data-testid={compact ? "mobile-add-to-cart" : "add-to-cart"}
    >
      <label
        className={
          compact ? "grid gap-1 text-sm font-semibold" : "grid gap-2 text-sm font-semibold"
        }
        htmlFor={`${statusId}-quantity`}
      >
        <span className={compact ? "sr-only" : undefined}>{copy.quantityLabel}</span>
        <select
          className={`${compact ? "w-16" : "w-24"} min-h-11 rounded-xl border border-brand-ink/20 bg-brand-white px-3`}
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
          compact ? "sr-only" : "min-h-6 text-sm font-semibold text-brand-turquoise-strong"
        }
        id={statusId}
      >
        {status}
      </p>
    </div>
  );
}
