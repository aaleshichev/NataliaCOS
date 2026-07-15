import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductFromNatalya } from "@/components/commerce/product-from-natalya";
import { getCommerceDetailCopy } from "@/content/commerce-detail";
import { isStorefrontLocale } from "@/content/storefront";
import { getCommerceStoreAdapter } from "@/lib/commerce";

type ThankYouPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ order?: string | string[] }>;
};

export const metadata: Metadata = {
  robots: { follow: false, index: false },
};

export default async function ThankYouPage({ params, searchParams }: ThankYouPageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const adapter = getCommerceStoreAdapter();
  if (!isStorefrontLocale(locale) || !adapter) notFound();
  const state = adapter.mode === "medusa" ? "live" : "test";
  const copy = getCommerceDetailCopy(locale, state);
  const rawOrder = Array.isArray(query.order) ? query.order[0] : query.order;
  const order = rawOrder?.match(/^(?:TEST-[A-Z0-9-]{1,75}|[1-9][0-9]{0,11})$/) ? rawOrder : null;
  const natalyaText = {
    he: getCommerceDetailCopy("he", state).thankNatalyaText,
    ru: getCommerceDetailCopy("ru", state).thankNatalyaText,
  };

  return (
    <main
      data-fragment-focus
      id="main-content"
      className="flex-1 bg-brand-pink/40 ps-page pe-page py-section"
      tabIndex={-1}
    >
      <div className="mx-auto grid w-full max-w-[90rem] gap-10">
        <section className="mx-auto w-full max-w-3xl rounded-[2.5rem] bg-brand-white p-8 text-start shadow-[0_1.5rem_5rem_rgba(31,51,49,0.1)] sm:p-12">
          {adapter.mode === "mock" ? (
            <p className="text-caption font-bold tracking-[0.18em] text-brand-turquoise-strong uppercase">
              TEST
            </p>
          ) : null}
          <h1 className="mt-4 text-heading">{copy.thankYouTitle}</h1>
          <p className="mt-5 text-body-lg text-brand-ink-muted">{copy.thankYouBody}</p>
          {order ? (
            <p className="mt-6 rounded-2xl bg-brand-gray p-4 font-semibold">
              {copy.orderReference}: <bdi dir="ltr">{order}</bdi>
            </p>
          ) : null}
          <Link
            className="mt-8 inline-flex min-h-11 items-center rounded-full bg-brand-ink px-6 py-3 font-semibold text-brand-white"
            href={`/${locale}/shop`}
          >
            {copy.continueShopping}
          </Link>
        </section>
        <ProductFromNatalya locale={locale} placement="thankYou" text={natalyaText} />
      </div>
    </main>
  );
}
