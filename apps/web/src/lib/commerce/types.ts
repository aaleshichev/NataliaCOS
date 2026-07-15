import type { StorefrontLocale } from "@/content/storefront";

export type CommerceLocale = StorefrontLocale;
export type LocalizedCommerceText = Record<CommerceLocale, string>;

export const commerceBrandSlugs = ["mesoestetic", "korean-cosmetics", "sun-protection"] as const;
export type CommerceBrandSlug = (typeof commerceBrandSlugs)[number];

export const skinConcernSlugs = [
  "acne",
  "pigmentation",
  "dryness",
  "longevity",
  "sensitive-skin",
] as const;
export type SkinConcernSlug = (typeof skinConcernSlugs)[number];

export const commerceSkinTypeSlugs = [
  "normal",
  "dry",
  "oily",
  "combination",
  "sensitive",
  "all-skin-types",
] as const;
export type CommerceSkinTypeSlug = (typeof commerceSkinTypeSlugs)[number];

export type CommerceCategoryAxis = "brand" | "concern" | "collection";
export type CommerceProductKind = "standard" | "bundle" | "gift-card";

/**
 * Metadata contract persisted on a Medusa Product. Medusa owns transactional
 * fields; these values make catalog records queryable before Sanity enrichment
 * is merged by `medusaHandle`.
 */
export type MedusaProductMetadata = {
  schemaVersion: 1;
  testCatalog: boolean;
  brand: CommerceBrandSlug;
  skinConcernTags: readonly SkinConcernSlug[];
  skinTypeTags: readonly CommerceSkinTypeSlug[];
  natalyaChoice: boolean;
  productKind: CommerceProductKind;
  localizedTitle: LocalizedCommerceText;
  localizedSummary: LocalizedCommerceText;
  forWhom: LocalizedCommerceText;
  ingredients: LocalizedCommerceText;
  fullInci: LocalizedCommerceText;
  usage: LocalizedCommerceText;
  contraindications: LocalizedCommerceText;
  faq: readonly CommerceFaq[];
  bundleComponents?: readonly {
    handle: string;
    quantity: number;
  }[];
  /** Legacy fallback only. Sanity `productEnrichment` wins when present. */
  whyIRecommend?: LocalizedCommerceText;
  /** Legacy fallback only. A caption-complete Sanity facade wins. */
  videoReviewUrl?: string;
};

export type CommerceFaq = {
  question: LocalizedCommerceText;
  answer: LocalizedCommerceText;
};

export type CommerceCaption = {
  href: string;
  locale: CommerceLocale;
  label: string;
};

export type ProductEnrichment = {
  medusaHandle: string;
  whyIRecommend: LocalizedCommerceText;
  crossSellHandles: readonly string[];
  video?: {
    embedUrl: string;
    title: LocalizedCommerceText;
    posterAlt: LocalizedCommerceText;
    posterSrc: string;
    captions: readonly CommerceCaption[];
  };
  source: "sanity" | "medusa-legacy" | "mock-sanity";
};

export type CommerceMoney = {
  amount: number;
  currencyCode: "ils";
};

export type CommerceProductVisual = {
  id: string;
  alt: LocalizedCommerceText;
  src?: string;
  treatment: "package" | "texture" | "in-hand";
};

export type CommerceProduct = {
  id: string;
  variantId: string;
  handle: string;
  price: CommerceMoney;
  inventory: "in-stock" | "preorder" | "unavailable";
  metadata: MedusaProductMetadata;
  enrichment?: ProductEnrichment;
  visuals: readonly CommerceProductVisual[];
  purchaseOptions?: readonly {
    label: LocalizedCommerceText;
    price: CommerceMoney;
    variantId: string;
  }[];
};

export type CommerceCategory = {
  axis: CommerceCategoryAxis;
  slug: string;
  title: LocalizedCommerceText;
  intro: LocalizedCommerceText;
  productHandles: readonly string[];
};

export type CommercePolicy = {
  testOnly: boolean;
  freeShippingThreshold: CommerceMoney;
  delivery: LocalizedCommerceText;
  returns: LocalizedCommerceText;
};

export type CommerceCatalog = {
  categories: readonly CommerceCategory[];
  products: readonly CommerceProduct[];
  policy: CommercePolicy | null;
  testCatalog: boolean;
};

export type CheckoutLineInput = {
  variantId: string;
  quantity: number;
};

export type CheckoutCustomerInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  city: string;
  postalCode: string;
};

export type GiftCardPersonalizationInput = {
  electronicDelivery: true;
  language: CommerceLocale;
  message: string;
  recipientEmail: string;
  recipientName: string;
  variantId: string;
};

export type SubmitOrderInput = {
  locale: CommerceLocale;
  items: readonly CheckoutLineInput[];
  customer: CheckoutCustomerInput;
  giftPersonalizations?: readonly GiftCardPersonalizationInput[];
  acceptedStoreTerms: true;
};

export type SubmittedOrder = {
  id: string;
  displayId: string;
  total: CommerceMoney;
  mode: "test" | "medusa";
};

export interface CommerceStoreAdapter {
  readonly mode: "mock" | "medusa";
  getCatalog(locale: CommerceLocale): Promise<CommerceCatalog>;
  submitOrder(input: SubmitOrderInput): Promise<SubmittedOrder>;
}
