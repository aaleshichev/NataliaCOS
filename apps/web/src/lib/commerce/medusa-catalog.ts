import { parseMedusaProductMetadata } from "./metadata.ts";
import type {
  CommerceCatalog,
  CommerceCategory,
  CommerceLocale,
  CommerceProduct,
  CommerceProductVisual,
  ProductEnrichment,
} from "./types.ts";

export type MedusaRegionRow = {
  id?: unknown;
  currency_code?: unknown;
  countries?: unknown;
};

export type MedusaProductRow = {
  id?: unknown;
  handle?: unknown;
  metadata?: unknown;
  images?: unknown;
  thumbnail?: unknown;
  variants?: unknown;
};

type MedusaVariantRow = {
  id?: unknown;
  title?: unknown;
  manage_inventory?: unknown;
  allow_backorder?: unknown;
  inventory_quantity?: unknown;
  calculated_price?: {
    calculated_amount?: unknown;
    currency_code?: unknown;
  };
  images?: unknown;
  thumbnail?: unknown;
};

const brandTitles = {
  mesoestetic: { he: "Mesoestetic", ru: "Mesoestetic" },
  "korean-cosmetics": { he: "קוסמטיקה קוריאנית", ru: "Корейская косметика" },
  "sun-protection": { he: "הגנה מהשמש", ru: "Солнцезащита" },
} as const;

const concernTitles = {
  acne: { he: "אקנה", ru: "Акне" },
  pigmentation: { he: "פיגמנטציה", ru: "Пигментация" },
  dryness: { he: "יובש והתייבשות", ru: "Сухость и обезвоженность" },
  longevity: { he: "Longevity", ru: "Longevity" },
  "sensitive-skin": { he: "עור רגיש", ru: "Чувствительная кожа" },
} as const;

const axisIntro = {
  brand: {
    he: "בחרתי להציג כאן רק מוצרים שעברו את הבדיקה האישית שלי. בכל עמוד אני מסבירה למי המוצר יכול להתאים ואיך לשלב אותו בשגרה.",
    ru: "Я собрала здесь только средства, которые прошли мою личную проверку. На каждой странице я объясняю, кому подходит продукт и как встроить его в уход.",
  },
  concern: {
    he: "אני מתחילה מהצורך של העור ולא מהבטחה שיווקית. בחרתי לכל קטגוריה מוצרים מאומתים שאפשר להשוות בשקט.",
    ru: "Я начинаю с задачи кожи, а не с рекламного обещания. Для каждой категории я вручную выбрала проверенные средства, которые можно спокойно сравнить.",
  },
  collection: {
    he: "אני בונה כל ערכה כרצף ברור ולא כאוסף אקראי. המחיר המושווה מחושב תמיד ממחירי הרכיבים הפעילים כעת.",
    ru: "Я собираю каждый набор как понятную последовательность, а не случайный комплект. Сравниваемая цена всегда рассчитывается из текущих цен компонентов.",
  },
} as const;

function records(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === "object"),
      )
    : [];
}

function safeVisualSource(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const source = value.trim();
  if (source.startsWith("/") && !source.startsWith("//")) return source;
  try {
    const url = new URL(source);
    return url.protocol === "https:" && !url.username && !url.password ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function imageSources(product: MedusaProductRow, variant: MedusaVariantRow) {
  const candidates = [
    product.thumbnail,
    ...records(product.images).map((image) => image.url),
    variant.thumbnail,
    ...records(variant.images).map((image) => image.url),
  ];
  return [
    ...new Set(candidates.map(safeVisualSource).filter((src): src is string => Boolean(src))),
  ];
}

function inventoryState(variant: MedusaVariantRow): CommerceProduct["inventory"] {
  if (variant.manage_inventory === false) return "in-stock";
  const quantity = Number(variant.inventory_quantity);
  if (Number.isFinite(quantity) && quantity > 0) return "in-stock";
  return variant.allow_backorder === true ? "preorder" : "unavailable";
}

function productFromRow(
  row: MedusaProductRow,
  enrichment: ProductEnrichment | undefined,
): CommerceProduct | null {
  const id = typeof row.id === "string" ? row.id.trim() : "";
  const handle = typeof row.handle === "string" ? row.handle.trim() : "";
  const metadata = parseMedusaProductMetadata(row.metadata);
  const variants = records(row.variants) as MedusaVariantRow[];
  const validVariants = variants
    .map((variant) => {
      const id = typeof variant.id === "string" ? variant.id.trim() : "";
      const amount = Number(variant.calculated_price?.calculated_amount);
      const currencyCode = String(variant.calculated_price?.currency_code ?? "").toLowerCase();
      return id && Number.isFinite(amount) && amount >= 0 && currencyCode === "ils"
        ? { amount, id, row: variant }
        : null;
    })
    .filter((variant): variant is NonNullable<typeof variant> => variant !== null);

  if (!id || !handle || !metadata || !validVariants.length || enrichment?.source !== "sanity") {
    return null;
  }

  const first = validVariants[0];
  if (!first) return null;
  const sources = imageSources(row, first.row);
  if (!metadata.testCatalog && sources.length < 3) return null;
  const visuals: CommerceProductVisual[] = (
    sources.length ? sources : [undefined, undefined, undefined]
  )
    .slice(0, 6)
    .map((src, index) => ({
      id: `${handle}-visual-${index + 1}`,
      alt: {
        he: `${metadata.localizedTitle.he} — תמונת מוצר ${index + 1}`,
        ru: `${metadata.localizedTitle.ru} — фото товара ${index + 1}`,
      },
      ...(src ? { src } : {}),
      treatment: (["package", "texture", "in-hand"] as const)[index % 3] ?? "package",
    }));

  return {
    id,
    handle,
    metadata,
    enrichment,
    inventory: inventoryState(first.row),
    price: { amount: first.amount, currencyCode: "ils" },
    purchaseOptions: validVariants.map((variant) => ({
      label: {
        he: typeof variant.row.title === "string" ? variant.row.title : metadata.localizedTitle.he,
        ru: typeof variant.row.title === "string" ? variant.row.title : metadata.localizedTitle.ru,
      },
      price: { amount: variant.amount, currencyCode: "ils" },
      variantId: variant.id,
    })),
    variantId: first.id,
    visuals,
  };
}

function category(
  axis: CommerceCategory["axis"],
  slug: string,
  title: CommerceCategory["title"],
  products: readonly CommerceProduct[],
): CommerceCategory | null {
  const productHandles = products
    .filter((product) => {
      if (product.metadata.productKind === "gift-card") return false;
      if (axis === "brand") return product.metadata.brand === slug;
      if (axis === "concern") return product.metadata.skinConcernTags.some((tag) => tag === slug);
      return product.metadata.productKind === "bundle";
    })
    .map((product) => product.handle);
  if (!productHandles.length) return null;
  const natalyaChoices = products.filter(
    (product) => productHandles.includes(product.handle) && product.metadata.natalyaChoice,
  ).length;
  if (natalyaChoices > 2) {
    throw new Error(`Category ${axis}/${slug} has more than two Natalya choices.`);
  }
  return { axis, intro: axisIntro[axis], productHandles, slug, title };
}

export function mapMedusaCatalog({
  enrichmentByHandle,
  products: rows,
  region,
}: {
  enrichmentByHandle: Readonly<Record<string, ProductEnrichment | undefined>>;
  products: readonly MedusaProductRow[];
  region: MedusaRegionRow;
}): CommerceCatalog {
  if (typeof region.id !== "string" || String(region.currency_code).toLowerCase() !== "ils") {
    throw new Error("A valid ILS Medusa region is required.");
  }
  const declaredTestStates = new Set(
    rows
      .map((row) => parseMedusaProductMetadata(row.metadata))
      .filter((metadata): metadata is NonNullable<typeof metadata> => metadata !== null)
      .map((metadata) => metadata.testCatalog),
  );
  if (declaredTestStates.size > 1) {
    throw new Error("TEST and live products cannot share one catalog.");
  }
  const products = rows
    .map((row) => {
      const handle = typeof row.handle === "string" ? row.handle : "";
      return productFromRow(row, enrichmentByHandle[handle]);
    })
    .filter((product): product is CommerceProduct => product !== null)
    // A real gift certificate is not an ordinary product: issuance,
    // redemption, resend, expiry, and refunds need a dedicated module. Keep
    // the complete TEST UX, but never publish a live gift row as purchasable.
    .filter(
      (product) => product.metadata.testCatalog || product.metadata.productKind !== "gift-card",
    );
  const testStates = new Set(products.map((product) => product.metadata.testCatalog));
  if (testStates.size > 1) throw new Error("TEST and live products cannot share one catalog.");

  const categories = [
    ...Object.entries(brandTitles).map(([slug, title]) => category("brand", slug, title, products)),
    ...Object.entries(concernTitles).map(([slug, title]) =>
      category("concern", slug, title, products),
    ),
    category(
      "collection",
      "longevity-bundles",
      { he: "ערכות Longevity", ru: "Longevity-наборы" },
      products,
    ),
  ].filter((item): item is CommerceCategory => item !== null);

  return {
    categories,
    policy: null,
    products,
    // Keep a TEST backend non-indexable even when every row was excluded from
    // publication because enrichment or required imagery is missing.
    testCatalog: declaredTestStates.has(true) || testStates.has(true),
  };
}

export function medusaLocale(locale: CommerceLocale) {
  return locale === "he" ? "he-IL" : "ru-IL";
}
