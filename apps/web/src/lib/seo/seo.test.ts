import assert from "node:assert/strict";
import test from "node:test";

import { verifiedPublicContent } from "../../content/verified-content.ts";
import { isIndexingAllowed, isProductionDeployment } from "./indexing.ts";
import {
  getPublishedContactOverrides,
  normalizeBusinessSchemaType,
  normalizePublishedSeoSiteSettings,
} from "./site-settings-data.ts";
import { FALLBACK_SITE_URL, getSiteUrl, parseSiteUrl } from "./site-url.ts";
import { buildBusinessJsonLd, buildFaqPageJsonLd, serializeJsonLd } from "./structured-data.ts";

test("site URL resolution accepts only credential-free HTTPS origins", () => {
  assert.equal(
    parseSiteUrl("https://example.com/path?query=1")?.toString(),
    "https://example.com/",
  );
  assert.equal(parseSiteUrl("http://example.com"), null);
  assert.equal(parseSiteUrl("https://user:password@example.com"), null);
  assert.equal(parseSiteUrl("not a URL"), null);

  assert.equal(
    getSiteUrl({ NATALYA_SITE_URL: "invalid", URL: "https://netlify.example/path" }).toString(),
    "https://netlify.example/",
  );
  assert.equal(getSiteUrl({}).toString(), `${FALLBACK_SITE_URL}/`);
});

test("indexing requires an explicit opt-in and a production deployment", () => {
  assert.equal(isIndexingAllowed({ CONTEXT: "production", NATALYA_ALLOW_INDEXING: "true" }), true);
  assert.equal(
    isIndexingAllowed({ CONTEXT: "deploy-preview", NATALYA_ALLOW_INDEXING: "true" }),
    false,
  );
  assert.equal(
    isIndexingAllowed({ CONTEXT: "production", NATALYA_ALLOW_INDEXING: "false" }),
    false,
  );
  assert.equal(isIndexingAllowed({ CONTEXT: "production" }), false);
  assert.equal(
    isIndexingAllowed({
      NATALYA_ALLOW_INDEXING: "true",
      NATALYA_SITE_URL: "https://example.com",
      NODE_ENV: "production",
    }),
    true,
  );
  assert.equal(
    isIndexingAllowed({ NATALYA_ALLOW_INDEXING: "true", NODE_ENV: "production" }),
    false,
  );
  assert.equal(isProductionDeployment({ CONTEXT: "branch-deploy" }), false);
});

test("business JSON-LD publishes only the owner-confirmed Stage 2 contact subset", () => {
  const business = buildBusinessJsonLd({
    locale: "ru",
    siteUrl: new URL("https://example.com"),
  });

  assert.deepEqual(business, {
    "@context": "https://schema.org",
    "@id": "https://example.com/#business",
    "@type": "LocalBusiness",
    address: {
      "@type": "PostalAddress",
      addressCountry: "IL",
      addressLocality: "Хайфа",
    },
    name: "Natalya Milner",
    sameAs: [
      verifiedPublicContent.contact.social.instagram,
      verifiedPublicContent.contact.social.facebook,
    ],
    telephone: verifiedPublicContent.contact.phone.dialable,
    url: "https://example.com/",
  });

  for (const unconfirmedProperty of [
    "aggregateRating",
    "logo",
    "medicalSpecialty",
    "openingHoursSpecification",
    "priceRange",
    "review",
  ]) {
    assert.equal(unconfirmedProperty in business, false);
  }
});

test("the publication boundary stays LocalBusiness until CONTENT confirms another type", () => {
  assert.equal(normalizeBusinessSchemaType("MedicalBusiness"), "MedicalBusiness");
  assert.equal(normalizeBusinessSchemaType("LocalBusiness"), "LocalBusiness");
  assert.equal(normalizeBusinessSchemaType("Physician"), "LocalBusiness");
  assert.equal(normalizeBusinessSchemaType(undefined), "LocalBusiness");
  assert.equal(
    buildBusinessJsonLd({
      locale: "he",
      siteSettings: normalizePublishedSeoSiteSettings({ schemaOrgType: "MedicalBusiness" }),
      siteUrl: new URL("https://example.com"),
    })["@type"],
    "LocalBusiness",
  );
});

test("valid but unconfirmed CMS fields cannot override the CONTENT publication boundary", () => {
  const settings = normalizePublishedSeoSiteSettings({
    addressCountry: "il",
    addressLocality: { he: "חיפה", ru: "Хайфа" },
    clinicAddress: { he: "רחוב הבדיקה 12, חיפה", ru: "Тестовая улица 12, Хайфа" },
    openingHours: [
      {
        closes: "18:00",
        daysOfWeek: ["Sunday", "Monday", "Sunday"],
        label: { he: "ראשון–שני", ru: "Воскресенье–понедельник" },
        opens: "09:00",
      },
    ],
    phone: "+972 50-123-4567",
    schemaOrgType: "LocalBusiness",
    socialLinks: [
      { platform: "instagram", url: "https://www.instagram.com/natalya_milner/" },
      { platform: "facebook", url: "https://facebook.com/natalya" },
      { platform: "youtube", url: "https://youtube.com/@natalya" },
    ],
  });
  const visible = getPublishedContactOverrides(settings, "ru");
  const business = buildBusinessJsonLd({
    locale: "ru",
    siteSettings: settings,
    siteUrl: new URL("https://example.com"),
  });

  assert.deepEqual(visible, {
    addressLabel: "Тестовая улица 12, Хайфа",
    facebookUrl: "https://facebook.com/natalya",
    hoursLabel: "Воскресенье–понедельник · 09:00–18:00",
    instagramUrl: "https://www.instagram.com/natalya_milner/",
    phoneHref: "tel:+972501234567",
    phoneLabel: "+972 50-123-4567",
    whatsappPhone: "+972501234567",
    youtubeUrl: "https://youtube.com/@natalya",
  });
  assert.deepEqual(business.address, {
    "@type": "PostalAddress",
    addressCountry: "IL",
    addressLocality: "Хайфа",
  });
  assert.equal("openingHoursSpecification" in business, false);
  assert.deepEqual(business.sameAs, [
    verifiedPublicContent.contact.social.instagram,
    verifiedPublicContent.contact.social.facebook,
  ]);
  assert.equal(business.telephone, verifiedPublicContent.contact.phone.dialable);
});

test("invalid CMS contact fields stay out of both visible overrides and JSON-LD", () => {
  const settings = normalizePublishedSeoSiteSettings({
    addressCountry: "Israel",
    addressLocality: { he: "עיר אחרת", ru: "Другой город" },
    clinicAddress: { he: " ", ru: "" },
    openingHours: [
      {
        closes: "18:00",
        daysOfWeek: ["Sunday"],
        label: { he: "ראשון" },
        opens: "invalid",
      },
    ],
    phone: "123",
    schemaOrgType: "Physician",
    socialLinks: [
      { platform: "instagram", url: "https://malicious.example/natalya" },
      { platform: "unknown", url: "https://example.com" },
      { platform: "facebook", url: "http://facebook.com/natalya" },
    ],
  });
  const visible = getPublishedContactOverrides(settings, "ru");
  const business = buildBusinessJsonLd({
    locale: "ru",
    siteSettings: settings,
    siteUrl: new URL("https://example.com"),
  });

  assert.deepEqual(visible, {});
  assert.equal(business["@type"], "LocalBusiness");
  assert.deepEqual(business.address, {
    "@type": "PostalAddress",
    addressCountry: "IL",
    addressLocality: "Хайфа",
  });
  assert.equal("openingHoursSpecification" in business, false);
  assert.deepEqual(business.sameAs, [
    verifiedPublicContent.contact.social.instagram,
    verifiedPublicContent.contact.social.facebook,
  ]);
  assert.equal(business.telephone, verifiedPublicContent.contact.phone.dialable);
});

test("FAQPage uses the exact visible questions and answers", () => {
  const faq = [
    { answer: "Exact first answer.", question: "Exact first question?" },
    { answer: "Exact second answer.", question: "Exact second question?" },
  ] as const;
  const document = buildFaqPageJsonLd({
    faq,
    locale: "ru",
    path: "/services/acne",
    siteUrl: new URL("https://example.com"),
  });

  assert.equal(document["@id"], "https://example.com/ru/services/acne#faq");
  assert.equal(document.url, "https://example.com/ru/services/acne");
  assert.deepEqual(document.mainEntity, [
    {
      "@type": "Question",
      acceptedAnswer: { "@type": "Answer", text: faq[0].answer },
      name: faq[0].question,
    },
    {
      "@type": "Question",
      acceptedAnswer: { "@type": "Answer", text: faq[1].answer },
      name: faq[1].question,
    },
  ]);
});

test("JSON-LD serialization escapes script-breaking and separator characters", () => {
  const serialized = serializeJsonLd({
    answer: "</script><script>alert(1)</script>",
    separators: "line\u2028paragraph\u2029",
  });

  assert.equal(serialized.includes("</script>"), false);
  assert.equal(serialized.includes("\\u003c/script>"), true);
  assert.equal(serialized.includes("\\u2028"), true);
  assert.equal(serialized.includes("\\u2029"), true);
  assert.deepEqual(JSON.parse(serialized), {
    answer: "</script><script>alert(1)</script>",
    separators: "line\u2028paragraph\u2029",
  });
});
