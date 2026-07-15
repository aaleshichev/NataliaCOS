import type { FaqCopy, StorefrontLocale } from "@/content/storefront";

import type { PublishedSeoSiteSettings } from "./site-settings-data.ts";
import { normalizeBusinessSchemaType } from "./site-settings-data.ts";
import { absoluteSiteUrl, getSiteUrl } from "./site-url.ts";

type JsonLdDocument = Record<string, unknown>;

const localityByLocale: Record<StorefrontLocale, string> = {
  he: "חיפה",
  ru: "Хайфа",
};

export function buildBusinessJsonLd({
  locale,
  siteSettings,
  siteUrl = getSiteUrl(),
}: {
  locale: StorefrontLocale;
  siteSettings?: PublishedSeoSiteSettings | null;
  siteUrl?: URL;
}): JsonLdDocument {
  const streetAddress = siteSettings?.clinicAddress?.[locale];
  const addressLocality =
    (streetAddress && siteSettings?.addressLocality?.[locale]) || localityByLocale[locale];
  const addressCountry = (streetAddress && siteSettings?.addressCountry) || "IL";
  const openingHoursSpecification = siteSettings?.openingHours.map((entry) => ({
    "@type": "OpeningHoursSpecification",
    closes: entry.closes,
    dayOfWeek: entry.daysOfWeek,
    opens: entry.opens,
  }));
  const sameAs = siteSettings?.socialLinks.map((link) => link.url);

  return {
    "@context": "https://schema.org",
    "@id": absoluteSiteUrl("/#business", siteUrl),
    "@type": normalizeBusinessSchemaType(siteSettings?.schemaOrgType),
    address: {
      "@type": "PostalAddress",
      addressCountry,
      addressLocality,
      ...(streetAddress ? { streetAddress } : {}),
    },
    name: "Natalya Milner",
    ...(openingHoursSpecification?.length ? { openingHoursSpecification } : {}),
    ...(sameAs?.length ? { sameAs } : {}),
    ...(siteSettings?.phone ? { telephone: siteSettings.phone.dialable } : {}),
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
