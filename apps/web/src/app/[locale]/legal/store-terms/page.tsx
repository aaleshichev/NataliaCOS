import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getCommerceDetailCopy } from "@/content/commerce-detail";
import { isStorefrontLocale } from "@/content/storefront";
import { parseCommerceConfig } from "@/lib/commerce";

type StoreTermsPageProps = { params: Promise<{ locale: string }> };

export const metadata: Metadata = {
  robots: { follow: false, index: false },
};

export default async function StoreTermsPage({ params }: StoreTermsPageProps) {
  const { locale } = await params;
  if (!isStorefrontLocale(locale)) notFound();
  const commerceConfig = parseCommerceConfig();
  const catalogState =
    commerceConfig.enabled && commerceConfig.mode === "medusa" ? "live" : "test";
  const copy = getCommerceDetailCopy(locale, catalogState);
  const commerceEnabled = commerceConfig.enabled;

  return (
    <main
      data-fragment-focus
      id="main-content"
      className="flex-1 bg-brand-gray ps-page pe-page py-section"
      tabIndex={-1}
    >
      <div className="mx-auto max-w-4xl text-start">
        <aside className="rounded-2xl border-2 border-amber-800/30 bg-amber-50 p-4 font-semibold text-amber-950">
          {catalogState === "test" ? "TEST · " : ""}DRAFT · NOINDEX
        </aside>
        <h1 className="mt-6 text-heading">{copy.storeTermsTitle}</h1>
        <p className="mt-5 text-body-lg text-brand-ink-muted">{copy.storeTermsIntro}</p>
        <div className="mt-8 grid gap-5">
          {copy.storeTermsSections.map((section) => (
            <section className="rounded-[2rem] bg-brand-white p-6 sm:p-8" key={section.title}>
              <h2 className="text-2xl font-semibold">{section.title}</h2>
              <p className="mt-4 leading-7 text-brand-ink-muted">{section.body}</p>
            </section>
          ))}
        </div>
        <Link
          className="mt-8 inline-flex min-h-11 items-center rounded-full bg-brand-ink px-6 py-3 font-semibold text-brand-white"
          href={`/${locale}/shop${commerceEnabled ? "/checkout" : ""}`}
        >
          {commerceEnabled ? copy.checkoutTitle : copy.continueShopping}
        </Link>
      </div>
    </main>
  );
}
