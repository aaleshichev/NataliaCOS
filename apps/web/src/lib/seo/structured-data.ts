import type { FaqCopy, StorefrontLocale } from "@/content/storefront";
import { verifiedPublicContent } from "../../content/verified-content.ts";

import type { PublishedSeoSiteSettings } from "./site-settings-data.ts";
import { absoluteSiteUrl, getSiteUrl } from "./site-url.ts";

type JsonLdDocument = Record<string, unknown>;

const localityByLocale: Record<StorefrontLocale, string> = {
  he: "חיפה",
  ru: "Хайфа",
};

export function buildBusinessJsonLd({
  locale,
  siteUrl = getSiteUrl(),
}: {
  locale: StorefrontLocale;
  siteSettings?: PublishedSeoSiteSettings | null;
  siteUrl?: URL;
}): JsonLdDocument {
  const contact = verifiedPublicContent.contact;

  return {
    "@context": "https://schema.org",
    "@id": absoluteSiteUrl("/#business", siteUrl),
    "@type": "LocalBusiness",
    address: {
      "@type": "PostalAddress",
      addressCountry: "IL",
      addressLocality: localityByLocale[locale],
    },
    name: verifiedPublicContent.brandName,
    sameAs: [contact.social.instagram, contact.social.facebook],
    telephone: contact.phone.dialable,
    url: absoluteSiteUrl("/", siteUrl),
  };
}

export function buildFaqPageJsonLd({
  faq,
  locale,
  path,
  siteUrl = getSiteUrl(),
}: {
  faq: readonly FaqCopy[];
  locale: StorefrontLocale;
  path: `/${string}`;
  siteUrl?: URL;
}): JsonLdDocument {
  const pageUrl = absoluteSiteUrl(`/${locale}${path}`, siteUrl);

  return {
    "@context": "https://schema.org",
    "@id": `${pageUrl}#faq`,
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
      name: item.question,
    })),
    url: pageUrl,
  };
}

export function serializeJsonLd(document: JsonLdDocument): string {
  return JSON.stringify(document)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
