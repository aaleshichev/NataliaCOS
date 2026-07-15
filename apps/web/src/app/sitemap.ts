import type { MetadataRoute } from "next";

import { serviceSlugs, storefrontLocales } from "@/content/storefront";
import { absoluteSiteUrl } from "@/lib/seo/site-url";

const publicPaths = [
  "",
  "/services",
  ...serviceSlugs.map((slug) => `/services/${slug}` as const),
  "/about",
  "/contact",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return storefrontLocales.flatMap((locale) =>
    publicPaths.map((path) => ({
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
