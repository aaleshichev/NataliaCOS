"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { CommerceDetailCopy } from "@/content/commerce-detail";
import type { StorefrontLocale } from "@/content/storefront";

import { useCart } from "./cart-provider";

type CheckoutFormCopy = Pick<
  CommerceDetailCopy,
  | "address1"
  | "cartEmpty"
  | "checkoutError"
  | "checkoutIntro"
  | "checkoutNoCard"
  | "checkoutTitle"
  | "city"
  | "continueShopping"
  | "email"
  | "firstName"
  | "giftMissingPersonalization"
  | "giftReturnToForm"
  | "lastName"
  | "phone"
  | "placeTestOrder"
  | "postalCode"
  | "processing"
  | "termsLabel"
  | "termsPrefix"
  | "termsSuffix"
>;

export function CheckoutForm({
  copy,
  giftVariantIds,
  locale,
}: {
  copy: CheckoutFormCopy;
  giftVariantIds: readonly string[];
  locale: StorefrontLocale;
}) {
  const router = useRouter();
  const { clear, giftPersonalizations, hydrated, items } = useCart();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (!hydrated) {
    return (
      <div className="min-h-96 animate-pulse rounded-[2rem] bg-brand-white" aria-hidden="true" />
    );
  }

  if (!items.length) {
    return (
      <section className="rounded-[2rem] bg-brand-white p-8 text-start">
        <h1 className="text-heading">{copy.checkoutTitle}</h1>
        <p className="mt-4 text-brand-ink-muted">{copy.cartEmpty}</p>
        <Link
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-brand-ink px-6 py-3 font-semibold text-brand-white"
          href={`/${locale}/shop`}
        >
          {copy.continueShopping}
        </Link>
      </section>
    );
  }

  const missingGiftPersonalization = items.some(
    (item) =>
      giftVariantIds.includes(item.variantId) &&
      !giftPersonalizations.some((gift) => gift.variantId === item.variantId),
  );

  if (missingGiftPersonalization) {
    return (
      <section className="rounded-[2rem] bg-brand-white p-8 text-start">
        <h1 className="text-heading">{copy.checkoutTitle}</h1>
        <p className="mt-5 text-body-lg text-brand-ink-muted">{copy.giftMissingPersonalization}</p>
        <Link
          className="mt-7 inline-flex min-h-11 items-center rounded-full bg-brand-ink px-6 py-3 font-semibold text-brand-white"
          href={`/${locale}/shop/gift-card`}
        >
          {copy.giftReturnToForm}
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-[2rem] bg-brand-white p-6 text-start sm:p-10">
      <h1 className="text-heading">{copy.checkoutTitle}</h1>
      <p className="mt-5 max-w-3xl text-body-lg text-brand-ink-muted">{copy.checkoutIntro}</p>
      <aside className="mt-6 rounded-2xl border-2 border-amber-700/30 bg-amber-50 p-4 font-semibold text-amber-950">
        {copy.checkoutNoCard}
      </aside>
      <form
        className="mt-8 grid gap-5"
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          setPending(true);
          const form = new FormData(event.currentTarget);
          const customer = Object.fromEntries(
            ["firstName", "lastName", "email", "phone", "address1", "city", "postalCode"].map(
              (key) => [key, String(form.get(key) ?? "")],
            ),
          );
          try {
            const response = await fetch("/api/commerce/checkout", {
              body: JSON.stringify({
                acceptedStoreTerms: form.get("acceptedStoreTerms") === "on",
                customer,
                giftPersonalizations: giftPersonalizations.filter((gift) =>
                  items.some((item) => item.variantId === gift.variantId),
                ),
                items: items.map(({ quantity, variantId }) => ({ quantity, variantId })),
                locale,
              }),
              headers: { "content-type": "application/json" },
              method: "POST",
            });
            const result = (await response.json()) as { displayId?: string };
            if (!response.ok || !result.displayId) throw new Error("checkout_failed");
            clear();
            router.push(`/${locale}/shop/thank-you?order=${encodeURIComponent(result.displayId)}`);
          } catch {
            setError(copy.checkoutError);
            setPending(false);
          }
        }}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <CheckoutField autoComplete="given-name" label={copy.firstName} name="firstName" />
          <CheckoutField autoComplete="family-name" label={copy.lastName} name="lastName" />
          <CheckoutField autoComplete="email" label={copy.email} name="email" type="email" />
          <CheckoutField autoComplete="tel" label={copy.phone} name="phone" type="tel" />
          <CheckoutField
            autoComplete="street-address"
            className="sm:col-span-2"
            label={copy.address1}
            name="address1"
          />
          <CheckoutField autoComplete="address-level2" label={copy.city} name="city" />
          <CheckoutField autoComplete="postal-code" label={copy.postalCode} name="postalCode" />
        </div>
        <label className="flex items-start gap-3 rounded-2xl bg-brand-gray p-4">
          <input
            className="mt-1 size-5 shrink-0"
            name="acceptedStoreTerms"
            required
            type="checkbox"
          />
          <span>
            {copy.termsPrefix}{" "}
            <Link
              className="font-semibold underline underline-offset-4"
              href={`/${locale}/legal/store-terms`}
            >
              {copy.termsLabel}
            </Link>{" "}
            {copy.termsSuffix}
          </span>
        </label>
        <p aria-live="assertive" className="min-h-6 font-semibold text-red-800">
          {error}
        </p>
        <button
          className="min-h-12 rounded-full bg-brand-turquoise-strong px-6 py-3 font-bold text-brand-white disabled:cursor-wait disabled:opacity-70"
          disabled={pending}
          type="submit"
        >
          {pending ? copy.processing : copy.placeTestOrder}
        </button>
      </form>
    </section>
  );
}

function CheckoutField({
  autoComplete,
  className,
  label,
  name,
  type = "text",
}: {
  autoComplete: string;
  className?: string;
  label: string;
  name: string;
  type?: "email" | "tel" | "text";
}) {
  return (
    <label className={["grid gap-2 font-semibold", className].filter(Boolean).join(" ")}>
      {label}
      <input
        autoComplete={autoComplete}
        className="min-h-12 rounded-xl border border-brand-ink/25 bg-brand-white px-4 font-normal"
        maxLength={name === "email" || name === "address1" ? 200 : 120}
        name={name}
        required
        type={type}
      />
    </label>
  );
}
