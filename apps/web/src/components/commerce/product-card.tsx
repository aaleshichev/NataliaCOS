import Link from "next/link";

import type { CommerceCopy } from "@/content/commerce";
import type { StorefrontLocale } from "@/content/storefront";
import { formatCommerceMoney } from "@/lib/commerce/money";
import type { CommerceProduct } from "@/lib/commerce/types";

import { ProductVisualPlaceholder } from "./product-visual-placeholder";

export function ProductCard({
  product,
  locale,
  copy,
}: {
  product: CommerceProduct;
  locale: StorefrontLocale;
  copy: CommerceCopy;
}) {
  const visual = product.visuals[0] ?? {
    id: `${product.handle}-pending`,
    alt: {
      he: copy.productImagePending,
      ru: copy.productImagePending,
    },
    treatment: "package" as const,
  };

  return (
    <article className="group flex h-full flex-col rounded-[2rem] border border-brand-ink/10 bg-brand-white p-4 shadow-[0_1rem_3rem_rgba(31,51,49,0.05)]">
      <ProductVisualPlaceholder locale={locale} visual={visual} />
      <div className="flex flex-1 flex-col px-2 pb-2 pt-5 text-start">
        {product.metadata.natalyaChoice ? (
          <p className="mb-3 self-start rounded-full bg-brand-pink px-3 py-1 text-xs font-bold text-brand-ink">
            {copy.natalyaChoice}
          </p>
        ) : null}
        <h2 className="text-xl font-semibold text-brand-ink">
          {product.metadata.localizedTitle[locale]}
        </h2>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-brand-ink-muted">
          {product.metadata.localizedSummary[locale]}
        </p>
        <p className="mt-4 text-lg font-bold text-brand-ink">
          <span className="sr-only">{copy.priceLabel}: </span>
          {formatCommerceMoney(product.price, locale)}
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-brand-ink px-5 py-2 text-sm font-semibold transition group-hover:bg-brand-ink group-hover:text-brand-white"
          href={`/${locale}/shop/products/${product.handle}`}
        >
          {copy.productAction}
        </Link>
      </div>
    </article>
  );
}
