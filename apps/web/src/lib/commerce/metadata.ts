import {
  commerceBrandSlugs,
  commerceSkinTypeSlugs,
  skinConcernSlugs,
  type CommerceFaq,
  type LocalizedCommerceText,
  type MedusaProductMetadata,
} from "./types.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function localizedText(value: unknown): LocalizedCommerceText | null {
  if (!isRecord(value) || typeof value.he !== "string" || typeof value.ru !== "string") {
    return null;
  }

  const he = value.he.trim();
  const ru = value.ru.trim();
  return he && ru ? { he, ru } : null;
}

function faqItems(value: unknown): readonly CommerceFaq[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const items = value.map((item) => {
    if (!isRecord(item)) {
      return null;
    }

    const question = localizedText(item.question);
    const answer = localizedText(item.answer);
    return question && answer ? { question, answer } : null;
  });

  return items.every((item) => item !== null) ? items : null;
}

export function parseMedusaProductMetadata(value: unknown): MedusaProductMetadata | null {
  if (!isRecord(value)) {
    return null;
  }

  const brand = typeof value.brand === "string" ? value.brand : "";
  const concerns = Array.isArray(value.skinConcernTags)
    ? value.skinConcernTags.filter((item): item is string => typeof item === "string")
    : [];
  const skinTypes = Array.isArray(value.skinTypeTags)
    ? value.skinTypeTags.filter((item): item is string => typeof item === "string")
    : [];
  const productKind = value.productKind;
  const localizedTitle = localizedText(value.localizedTitle);
  const localizedSummary = localizedText(value.localizedSummary);
  const forWhom = localizedText(value.forWhom);
  const ingredients = localizedText(value.ingredients);
  const fullInci = localizedText(value.fullInci);
  const usage = localizedText(value.usage);
  const contraindications = localizedText(value.contraindications);
  const faq = faqItems(value.faq);

  if (
    value.schemaVersion !== 1 ||
    typeof value.testCatalog !== "boolean" ||
    !commerceBrandSlugs.some((item) => item === brand) ||
    concerns.some((item) => !skinConcernSlugs.some((allowed) => allowed === item)) ||
    !skinTypes.length ||
    skinTypes.some((item) => !commerceSkinTypeSlugs.some((allowed) => allowed === item)) ||
    typeof value.natalyaChoice !== "boolean" ||
    !["standard", "bundle", "gift-card"].includes(String(productKind)) ||
    !localizedTitle ||
    !localizedSummary ||
    !forWhom ||
    !ingredients ||
    !fullInci ||
    !usage ||
    !contraindications ||
    !faq ||
    faq.length < 3 ||
    faq.length > 5 ||
    new Set(concerns).size !== concerns.length ||
    new Set(skinTypes).size !== skinTypes.length ||
    (skinTypes.includes("all-skin-types") && skinTypes.length !== 1)
  ) {
    return null;
  }

  const bundleComponents = Array.isArray(value.bundleComponents)
    ? value.bundleComponents
        .map((item) => {
          if (
            !isRecord(item) ||
            typeof item.handle !== "string" ||
            !Number.isInteger(item.quantity)
          ) {
            return null;
          }

          const handle = item.handle.trim();
          const quantity = item.quantity as number;
          return handle && quantity > 0 && quantity <= 20 ? { handle, quantity } : null;
        })
        .filter((item): item is { handle: string; quantity: number } => item !== null)
    : undefined;
  const whyIRecommend = localizedText(value.whyIRecommend) ?? undefined;
  const videoReviewUrl =
    typeof value.videoReviewUrl === "string" ? value.videoReviewUrl.trim() : undefined;

  if (
    (productKind === "bundle" && (!bundleComponents || bundleComponents.length < 2)) ||
    (productKind !== "bundle" && bundleComponents?.length)
  ) {
    return null;
  }

  return {
    schemaVersion: 1,
    testCatalog: value.testCatalog,
    brand: brand as MedusaProductMetadata["brand"],
    skinConcernTags: concerns as MedusaProductMetadata["skinConcernTags"],
    skinTypeTags: skinTypes as MedusaProductMetadata["skinTypeTags"],
    natalyaChoice: value.natalyaChoice,
    productKind: productKind as MedusaProductMetadata["productKind"],
    localizedTitle,
    localizedSummary,
    forWhom,
    ingredients,
    fullInci,
    usage,
    contraindications,
    faq,
    ...(bundleComponents?.length ? { bundleComponents } : {}),
    ...(whyIRecommend ? { whyIRecommend } : {}),
    ...(videoReviewUrl ? { videoReviewUrl } : {}),
  };
}
