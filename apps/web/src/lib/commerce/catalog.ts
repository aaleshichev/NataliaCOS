import type {
  CommerceCatalog,
  CommerceCategory,
  CommerceCategoryAxis,
  CommerceProduct,
  CommerceSkinTypeSlug,
  SkinConcernSlug,
} from "./types.ts";
import { commerceSkinTypeSlugs } from "./types.ts";

export type CatalogFilters = {
  brand?: string;
  concern?: string;
  skinType?: CommerceSkinTypeSlug;
  price?: "under-200" | "200-300" | "over-300";
};

export function findCommerceCategory(
  catalog: CommerceCatalog,
  axis: string,
  slug: string,
): CommerceCategory | undefined {
  return catalog.categories.find((category) => category.axis === axis && category.slug === slug);
}

export function findCommerceProduct(
  catalog: CommerceCatalog,
  handle: string,
): CommerceProduct | undefined {
  return catalog.products.find((product) => product.handle === handle);
}

export function isCommerceCategoryAxis(value: string): value is CommerceCategoryAxis {
  return value === "brand" || value === "concern" || value === "collection";
}

export function productsForCategory(
  catalog: CommerceCatalog,
  category: CommerceCategory,
  filters: CatalogFilters,
): CommerceProduct[] {
  return category.productHandles
    .map((handle) => findCommerceProduct(catalog, handle))
    .filter((product): product is CommerceProduct => Boolean(product))
    .filter((product) => !filters.brand || product.metadata.brand === filters.brand)
    .filter(
      (product) =>
        !filters.concern ||
        product.metadata.skinConcernTags.includes(filters.concern as SkinConcernSlug),
    )
    .filter(
      (product) =>
        !filters.skinType ||
        product.metadata.skinTypeTags.includes(filters.skinType) ||
        (filters.skinType !== "all-skin-types" &&
          product.metadata.skinTypeTags.includes("all-skin-types")),
    )
    .filter((product) => {
      if (filters.price === "under-200") return product.price.amount < 200;
      if (filters.price === "200-300")
        return product.price.amount >= 200 && product.price.amount <= 300;
      if (filters.price === "over-300") return product.price.amount > 300;
      return true;
    });
}

export function readCatalogFilters(
  searchParams: Record<string, string | string[] | undefined>,
): CatalogFilters {
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const price = first(searchParams.price);
  const skinTypeValue = first(searchParams.skinType);
  const skinType = commerceSkinTypeSlugs.find((candidate) => candidate === skinTypeValue);

  return {
    brand: first(searchParams.brand),
    concern: first(searchParams.concern),
    skinType,
    price: price === "under-200" || price === "200-300" || price === "over-300" ? price : undefined,
  };
}
