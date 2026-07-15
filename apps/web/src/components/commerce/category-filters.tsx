import Link from "next/link";

import type { CommerceCopy } from "@/content/commerce";
import type { StorefrontLocale } from "@/content/storefront";
import type { CommerceCatalog } from "@/lib/commerce/types";

import type { CatalogFilters } from "@/lib/commerce/catalog";
import { commerceSkinTypeSlugs } from "@/lib/commerce/types";

import { CategoryFilterDrawer } from "./category-filter-drawer";

function FilterFields({
  catalog,
  copy,
  filters,
  locale,
}: {
  catalog: CommerceCatalog;
  copy: CommerceCopy;
  filters: CatalogFilters;
  locale: StorefrontLocale;
}) {
  const brands = catalog.categories.filter((category) => category.axis === "brand");
  const concerns = catalog.categories.filter((category) => category.axis === "concern");

  return (
    <div className="grid gap-4">
      <label className="grid gap-2 text-sm font-semibold">
        {copy.filterBrand}
        <select
          className="min-h-11 rounded-xl border border-brand-ink/20 bg-brand-white px-3"
          defaultValue={filters.brand ?? ""}
          name="brand"
        >
          <option value="">{copy.filterAny}</option>
          {brands.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.title[locale]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        {copy.filterConcern}
        <select
          className="min-h-11 rounded-xl border border-brand-ink/20 bg-brand-white px-3"
          defaultValue={filters.concern ?? ""}
          name="concern"
        >
          <option value="">{copy.filterAny}</option>
          {concerns.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.title[locale]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        {copy.filterPrice}
        <select
          className="min-h-11 rounded-xl border border-brand-ink/20 bg-brand-white px-3"
          defaultValue={filters.price ?? ""}
          name="price"
        >
          <option value="">{copy.filterAny}</option>
          <option value="under-200">{copy.filterUnder200}</option>
          <option value="200-300">{copy.filter200To300}</option>
          <option value="over-300">{copy.filterOver300}</option>
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        {copy.filterSkinType}
        <select
          className="min-h-11 rounded-xl border border-brand-ink/20 bg-brand-white px-3"
          defaultValue={filters.skinType ?? ""}
          name="skinType"
        >
          <option value="">{copy.filterAny}</option>
          {commerceSkinTypeSlugs.map((skinType) => (
            <option key={skinType} value={skinType}>
              {copy.skinTypes[skinType]}
            </option>
          ))}
        </select>
      </label>
      <button
        className="min-h-11 rounded-full bg-brand-ink px-5 py-2 font-semibold text-brand-white"
        type="submit"
      >
        {copy.filterApply}
      </button>
    </div>
  );
}

export function CategoryFilters({
  catalog,
  copy,
  filters,
  locale,
  resetPath,
}: {
  catalog: CommerceCatalog;
  copy: CommerceCopy;
  filters: CatalogFilters;
  locale: StorefrontLocale;
  resetPath: string;
}) {
  return (
    <aside aria-label={copy.filterTitle}>
      <CategoryFilterDrawer closeLabel={copy.filterClose} openLabel={copy.filterOpen}>
        <form className="mt-4" method="get">
          <FilterFields catalog={catalog} copy={copy} filters={filters} locale={locale} />
          <Link
            className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
            href={`/${locale}${resetPath}`}
          >
            {copy.filterReset}
          </Link>
        </form>
      </CategoryFilterDrawer>
      <form
        className="hidden rounded-[1.5rem] border border-brand-ink/15 bg-brand-white p-5 md:block"
        method="get"
      >
        <h2 className="mb-4 text-lg font-semibold">{copy.filterTitle}</h2>
        <FilterFields catalog={catalog} copy={copy} filters={filters} locale={locale} />
        <Link
          className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
          href={`/${locale}${resetPath}`}
        >
          {copy.filterReset}
        </Link>
      </form>
    </aside>
  );
}
