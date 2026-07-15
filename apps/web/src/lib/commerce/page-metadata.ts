import type { Metadata } from "next";

import type { CommerceStoreAdapter } from "./types.ts";

export function commercePageMetadata({
  adapter,
  description,
  testCatalog = false,
  title,
}: {
  adapter: CommerceStoreAdapter | null;
  description: string;
  testCatalog?: boolean;
  title: string;
}): Metadata {
  return {
    description,
    title,
    ...(adapter?.mode === "mock" || testCatalog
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
