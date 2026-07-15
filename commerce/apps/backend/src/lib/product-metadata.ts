export const PRODUCT_METADATA_SCHEMA_VERSION = 1 as const;

export const PRODUCT_BRANDS = [
  "mesoestetic",
  "korean-cosmetics",
  "sun-protection",
] as const;

export const SKIN_CONCERN_TAGS = [
  "acne",
  "pigmentation",
  "dryness",
  "longevity",
  "sensitive-skin",
] as const;

export const SKIN_TYPE_TAGS = [
  "normal",
  "dry",
  "oily",
  "combination",
  "sensitive",
  "all-skin-types",
] as const;

export type ProductBrand = (typeof PRODUCT_BRANDS)[number];
export type SkinConcernTag = (typeof SKIN_CONCERN_TAGS)[number];
export type SkinTypeTag = (typeof SKIN_TYPE_TAGS)[number];
export type ProductKind = "standard" | "bundle" | "gift-card";

export interface LocalizedEditorialText {
  he: string;
  ru: string;
}

export const SKIN_TYPE_LABELS: Record<SkinTypeTag, LocalizedEditorialText> = {
  normal: { he: "עור רגיל", ru: "Нормальная кожа" },
  dry: { he: "עור יבש", ru: "Сухая кожа" },
  oily: { he: "עור שמן", ru: "Жирная кожа" },
  combination: { he: "עור מעורב", ru: "Комбинированная кожа" },
  sensitive: { he: "עור רגיש", ru: "Чувствительная кожа" },
  "all-skin-types": { he: "כל סוגי העור", ru: "Все типы кожи" },
};

export interface BundleComponentMetadata {
  handle: string;
  quantity: number;
}

export interface ProductMetadataFaqItem {
  question: LocalizedEditorialText;
  answer: LocalizedEditorialText;
}

/**
 * JSON-safe product metadata stored on Medusa Product records.
 *
 * Sanity `productEnrichment` is authoritative for editorial video,
 * recommendation copy, and curated cross-sell. The two deprecated fields
 * below remain typed only so a storefront can read legacy records while the
 * catalog is migrated; new editorial updates must be made in Sanity.
 */
export interface NatalyaProductMetadata {
  schemaVersion: typeof PRODUCT_METADATA_SCHEMA_VERSION;
  testCatalog: boolean;
  brand: ProductBrand;
  skinConcernTags: SkinConcernTag[];
  skinTypeTags: SkinTypeTag[];
  natalyaChoice: boolean;
  productKind: ProductKind;
  localizedTitle: LocalizedEditorialText;
  localizedSummary: LocalizedEditorialText;
  forWhom: LocalizedEditorialText;
  ingredients: LocalizedEditorialText;
  fullInci: LocalizedEditorialText;
  usage: LocalizedEditorialText;
  contraindications: LocalizedEditorialText;
  faq: ProductMetadataFaqItem[];
  bundleComponents?: BundleComponentMetadata[];
  /** @deprecated Sanity `productEnrichment.videoReview` is authoritative. */
  videoReviewUrl?: string;
  /** @deprecated Sanity `productEnrichment.whyIRecommend` is authoritative. */
  whyIRecommend?: LocalizedEditorialText | string;
}

export const TEST_CATALOG_NOTICE: LocalizedEditorialText = {
  he: "קטלוג בדיקה בלבד — זה אינו מוצר אמיתי, אינו למכירה ואינו כולל טענות מוצר.",
  ru: "Только тестовый каталог — это не реальный товар, он не продаётся и не содержит товарных обещаний.",
};

export function createTestProductMetadata(
  input: Omit<NatalyaProductMetadata, "schemaVersion" | "testCatalog">,
): NatalyaProductMetadata {
  return {
    ...input,
    schemaVersion: PRODUCT_METADATA_SCHEMA_VERSION,
    testCatalog: true,
  };
}
