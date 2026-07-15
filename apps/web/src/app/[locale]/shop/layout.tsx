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

  return (
    <CartProvider>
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
