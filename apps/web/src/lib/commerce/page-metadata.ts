import type { Metadata } from "next";

import type { StorefrontLocale } from "../../content/storefront.ts";
import { localizedAlternates } from "../localized-metadata.ts";
import type { CommerceStoreAdapter } from "./types.ts";

export function commercePageMetadata({
  adapter,
  description,
  locale,
  path,
  testCatalog = false,
  title,
}: {
  adapter: CommerceStoreAdapter | null;
  description: string;
  locale: StorefrontLocale;
  path: `/${string}`;
  testCatalog?: boolean;
  title: string;
}): Metadata {
  return {
    alternates: localizedAlternates(locale, path),
    description,
    title,
    ...(!adapter || adapter.mode === "mock" || testCatalog
      ? {
          robots: {
            follow: false,
            index: false,
          },
        }
      : {}),
  };
}

export function transactionalCommercePageMetadata({
  description,
  title,
}: {
  description: string;
  title: string;
}): Metadata {
  return {
    description,
    robots: { follow: false, index: false },
    title,
  };
}
