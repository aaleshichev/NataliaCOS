import type { CommerceCopy } from "@/content/commerce";

export function TestCatalogBanner({ copy }: { copy: CommerceCopy }) {
  return (
    <aside
      className="bg-amber-50 ps-page pe-page py-3 text-amber-950"
      data-testid="test-catalog-banner"
    >
      <div className="mx-auto flex max-w-[90rem] flex-col gap-1 text-start sm:flex-row sm:items-baseline sm:gap-3">
        <strong>{copy.testBanner}</strong>
        <span className="text-sm">{copy.testDetail}</span>
      </div>
    </aside>
  );
}
