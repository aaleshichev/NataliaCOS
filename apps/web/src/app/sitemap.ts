import type { MetadataRoute } from "next";

import { serviceSlugs, storefrontLocales } from "@/content/storefront";
import { getCommerceStoreAdapter } from "@/lib/commerce";
import { absoluteSiteUrl } from "@/lib/seo/site-url";

const publicPaths = [
  "",
  "/services",
  ...serviceSlugs.map((slug) => `/services/${slug}` as const),
  "/about",
  "/contact",
] as const;

function localizedEntries(paths: readonly string[]): MetadataRoute.Sitemap {
  return storefrontLocales.flatMap((locale) =>
    paths.map((path) => ({
      alternates: {
        languages: {
          he: absoluteSiteUrl(`/he${path}`),
          ru: absoluteSiteUrl(`/ru${path}`),
          "x-default": absoluteSiteUrl(`/he${path}`),
        },
      },
      url: absoluteSiteUrl(`/${locale}${path}`),
    })),
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publicEntries = localizedEntries(publicPaths);
  const adapter = getCommerceStoreAdapter();

  if (!adapter || adapter.mode !== "medusa") {
    return publicEntries;
  }

  try {
    const catalog = await adapter.getCatalog("he");
    if (catalog.testCatalog) return publicEntries;

    const shopPaths = [
      "/shop",
      ...catalog.categories.map(
        (category) =>
          `/shop/category/${encodeURIComponent(category.axis)}/${encodeURIComponent(category.slug)}`,
      ),
      ...catalog.products.map((product) => `/shop/products/${encodeURIComponent(product.handle)}`),
    ];

    return [...publicEntries, ...localizedEntries(shopPaths)];
  } catch {
    return publicEntries;
  }
}
