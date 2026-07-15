import {
  PRODUCT_BRANDS,
  PRODUCT_METADATA_SCHEMA_VERSION,
  SKIN_CONCERN_TAGS,
  SKIN_TYPE_TAGS,
  TEST_CATALOG_NOTICE,
  type NatalyaProductMetadata,
} from "../../lib/product-metadata";
import {
  CANONICAL_TEST_PRODUCT_HANDLES,
  TEST_CATALOG_CATEGORIES,
  TEST_CATALOG_PRODUCTS,
} from "../test-catalog";
import giftCardFixture from "../../../../../contracts/test-catalog-gift-card.fixture.json";
import serumMetadataFixture from "../../../../../contracts/test-catalog-serum-metadata.fixture.json";

describe("Stage 2 TEST catalog contracts", () => {
  it("matches the dependency-free storefront parser fixture", () => {
    expect(TEST_CATALOG_PRODUCTS[0].metadata).toEqual(serumMetadataFixture);
  });

  it("keeps all catalog records unmistakably test-only", () => {
    for (const product of TEST_CATALOG_PRODUCTS) {
      expect(product.title.he).toContain("[TEST]");
      expect(product.title.ru).toContain("[TEST]");
      expect(product.metadata.testCatalog).toBe(true);
      expect(product.metadata.schemaVersion).toBe(
        PRODUCT_METADATA_SCHEMA_VERSION,
      );
      expect(product.metadata.localizedTitle).toEqual(product.title);
      expect(product.metadata.localizedSummary).toEqual(TEST_CATALOG_NOTICE);

      const localizedFields = [
        "localizedTitle",
        "localizedSummary",
        "forWhom",
        "ingredients",
        "fullInci",
        "usage",
        "contraindications",
      ] as const;

      for (const field of localizedFields) {
        expect(product.metadata[field].he.trim()).not.toBe("");
        expect(product.metadata[field].ru.trim()).not.toBe("");
      }

      expect(product.metadata.faq.length).toBeGreaterThanOrEqual(3);
      expect(product.metadata.faq.length).toBeLessThanOrEqual(5);
      for (const item of product.metadata.faq) {
        expect(item.question.he.trim()).not.toBe("");
        expect(item.question.ru.trim()).not.toBe("");
        expect(item.answer.he.trim()).not.toBe("");
        expect(item.answer.ru.trim()).not.toBe("");
      }

      expect(PRODUCT_BRANDS.includes(product.metadata.brand)).toBe(true);
      expect(
        product.metadata.skinConcernTags.every((tag) =>
          SKIN_CONCERN_TAGS.includes(tag),
        ),
      ).toBe(true);
      expect(new Set(product.metadata.skinConcernTags).size).toBe(
        product.metadata.skinConcernTags.length,
      );
      expect(
        product.metadata.skinTypeTags.every((tag) =>
          SKIN_TYPE_TAGS.includes(tag),
        ),
      ).toBe(true);
      expect(new Set(product.metadata.skinTypeTags).size).toBe(
        product.metadata.skinTypeTags.length,
      );
      if (product.metadata.skinTypeTags.includes("all-skin-types")) {
        expect(product.metadata.skinTypeTags).toEqual(["all-skin-types"]);
      }
      if (product.metadata.productKind === "bundle") {
        expect(
          product.metadata.bundleComponents?.length,
        ).toBeGreaterThanOrEqual(2);
      } else {
        expect(product.metadata.bundleComponents).toBeUndefined();
      }
      expect(product.metadata.videoReviewUrl).toBeUndefined();
      expect(product.metadata.whyIRecommend).toBeUndefined();
    }
  });

  it("uses unique handles, ILS prices, inventory, and valid category links", () => {
    const categoryHandles = new Set(
      TEST_CATALOG_CATEGORIES.map(({ handle }) => handle),
    );
    const productHandles = TEST_CATALOG_PRODUCTS.map(({ handle }) => handle);

    expect(categoryHandles.size).toBe(TEST_CATALOG_CATEGORIES.length);
    expect(new Set(productHandles).size).toBe(productHandles.length);
    expect(productHandles).toEqual([...CANONICAL_TEST_PRODUCT_HANDLES]);
    expect(new Set(TEST_CATALOG_CATEGORIES.map(({ axis }) => axis))).toEqual(
      new Set(["brand", "concern", "collection"]),
    );

    for (const product of TEST_CATALOG_PRODUCTS) {
      expect(product.price.currencyCode).toBe("ils");
      expect(Number.isInteger(product.price.amount)).toBe(true);
      expect(product.price.amount).toBeGreaterThan(0);
      expect(Number.isInteger(product.inventoryQuantity)).toBe(true);
      expect(product.inventoryQuantity).toBeGreaterThanOrEqual(0);
      if (!product.manageInventory) {
        expect(product.inventoryQuantity).toBe(0);
      }
      expect(product.categoryHandles.length).toBeGreaterThan(0);
      expect(
        product.categoryHandles.every((handle) => categoryHandles.has(handle)),
      ).toBe(true);
    }
  });

  it("keeps bundle composition handle-based and internally valid", () => {
    const productHandles = new Set<string>(
      TEST_CATALOG_PRODUCTS.map(({ handle }) => handle),
    );
    const bundles = TEST_CATALOG_PRODUCTS.filter(
      ({ metadata }) => metadata.productKind === "bundle",
    );

    expect(bundles.length).toBeGreaterThan(0);

    for (const bundle of bundles) {
      const components = bundle.metadata.bundleComponents ?? [];
      expect(components.length).toBeGreaterThanOrEqual(2);
      expect(new Set(components.map(({ handle }) => handle)).size).toBe(
        components.length,
      );

      for (const component of components) {
        expect(component.handle).not.toBe(bundle.handle);
        expect(productHandles.has(component.handle)).toBe(true);
        expect(Number.isInteger(component.quantity)).toBe(true);
        expect(component.quantity).toBeGreaterThan(0);
      }

      const componentsPrice = components.reduce((sum, component) => {
        const product = TEST_CATALOG_PRODUCTS.find(
          ({ handle }) => handle === component.handle,
        );
        return sum + (product?.price.amount ?? 0) * component.quantity;
      }, 0);
      expect(componentsPrice).toBeGreaterThan(bundle.price.amount);
    }
  });

  it("includes a clearly gated TEST gift-card contract", () => {
    const giftCard = TEST_CATALOG_PRODUCTS.find(
      ({ handle }) => handle === "test-gift-card",
    );

    expect(giftCard).toBeDefined();
    expect(giftCard?.metadata.productKind).toBe("gift-card");
    expect(giftCard?.metadata.testCatalog).toBe(true);
    expect(giftCard?.manageInventory).toBe(false);
    expect(giftCard?.metadata.bundleComponents).toBeUndefined();
    expect(giftCard?.metadata.skinTypeTags).toEqual(["all-skin-types"]);
    expect({
      metadata: giftCard && {
        schemaVersion: giftCard.metadata.schemaVersion,
        testCatalog: giftCard.metadata.testCatalog,
        brand: giftCard.metadata.brand,
        skinConcernTags: giftCard.metadata.skinConcernTags,
        skinTypeTags: giftCard.metadata.skinTypeTags,
        natalyaChoice: giftCard.metadata.natalyaChoice,
        productKind: giftCard.metadata.productKind,
      },
      variants: giftCard?.variants,
    }).toEqual(giftCardFixture);
    expect(giftCard?.sku).toBe(giftCardFixture.variants[1].sku);
    expect(giftCard?.price).toEqual(giftCardFixture.variants[1].price);
  });

  it("types legacy editorial metadata without making it authoritative", () => {
    const compatibilityMetadata: NatalyaProductMetadata = {
      ...TEST_CATALOG_PRODUCTS[0].metadata,
      videoReviewUrl: "https://video.invalid/test-only",
      whyIRecommend: {
        he: "תוכן תאימות לבדיקה בלבד",
        ru: "Только тестовый текст совместимости",
      },
    };

    expect(compatibilityMetadata.videoReviewUrl).toContain("test-only");
    expect(compatibilityMetadata.whyIRecommend).toEqual({
      he: "תוכן תאימות לבדיקה בלבד",
      ru: "Только тестовый текст совместимости",
    });
  });
});
