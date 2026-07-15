import { notFound } from "next/navigation";

import { CartProvider } from "@/components/commerce/cart-provider";
import { ShopSectionNav } from "@/components/commerce/shop-section-nav";
import { getCommerceCopy } from "@/content/commerce";
import { isStorefrontLocale } from "@/content/storefront";
import { getCommerceStoreAdapter } from "@/lib/commerce";

type ShopLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function ShopLayout({ children, params }: ShopLayoutProps) {
  const { locale } = await params;

  if (!isStorefrontLocale(locale)) {
    notFound();
  }

  const adapter = getCommerceStoreAdapter();
  const copy = getCommerceCopy(locale, adapter?.mode === "medusa" ? "live" : "test");
  const catalog = adapter ? await adapter.getCatalog(locale) : null;
  const validVariants =
    catalog?.products
      .filter((product) => product.inventory !== "unavailable")
      .flatMap((product) => [
        { handle: product.handle, variantId: product.variantId },
        ...(product.purchaseOptions ?? []).map((option) => ({
          handle: product.handle,
          variantId: option.variantId,
        })),
      ]) ?? [];

  return (
    <CartProvider validVariants={validVariants}>
      {adapter ? (
        <ShopSectionNav
          cartLabel={copy.shopNavCart}
          homeLabel={copy.shopNavHome}
          label={copy.shopNavLabel}
          locale={locale}
        />
      ) : null}
      {children}
    </CartProvider>
  );
}
