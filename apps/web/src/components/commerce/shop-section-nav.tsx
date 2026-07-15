"use client";

import Link from "next/link";

import type { StorefrontLocale } from "@/content/storefront";

import { useCart } from "./cart-provider";

export function ShopSectionNav({
  locale,
  label,
  homeLabel,
  cartLabel,
}: {
  locale: StorefrontLocale;
  label: string;
  homeLabel: string;
  cartLabel: string;
}) {
  const { count, hydrated } = useCart();

  return (
    <nav aria-label={label} className="border-b border-brand-ink/10 bg-brand-gray/70">
      <div className="mx-auto flex w-full max-w-[90rem] items-center justify-between gap-4 ps-page pe-page py-3">
        <Link
          className="font-semibold text-brand-ink underline-offset-4 hover:underline"
          href={`/${locale}/shop`}
        >
          {homeLabel}
        </Link>
        <Link
          className="inline-flex min-h-11 items-center rounded-full bg-brand-ink px-4 py-2 text-sm font-semibold text-brand-white"
          href={`/${locale}/shop/cart`}
        >
          {cartLabel}
          <span
            aria-hidden="true"
            className="ms-2 rounded-full bg-brand-white px-2 py-0.5 text-brand-ink"
          >
            {hydrated ? count : 0}
          </span>
        </Link>
      </div>
    </nav>
  );
}
