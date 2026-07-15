import type { Metadata } from "next";

import type { StorefrontLocale } from "@/content/storefront";

export function localizedAlternates(
  locale: StorefrontLocale,
  path: "" | `/${string}`,
): Metadata["alternates"] {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      he: `/he${path}`,
      ru: `/ru${path}`,
      "x-default": `/he${path}`,
    },
  };
}
