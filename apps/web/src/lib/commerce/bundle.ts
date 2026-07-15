import type { CommerceCatalog, CommerceMoney, CommerceProduct } from "./types.ts";

export type BundlePricing = {
  components: readonly { product: CommerceProduct; quantity: number }[];
  componentTotal: CommerceMoney;
  bundlePrice: CommerceMoney;
  savings: CommerceMoney | null;
};

export function deriveBundlePricing(
  catalog: CommerceCatalog,
  bundle: CommerceProduct,
): BundlePricing | null {
  const definitions = bundle.metadata.bundleComponents;
  if (bundle.metadata.productKind !== "bundle" || !definitions?.length) return null;

  const components = definitions.map(({ handle, quantity }) => {
    const product = catalog.products.find((candidate) => candidate.handle === handle);
    return product ? { product, quantity } : null;
  });
  if (components.some((component) => component === null)) return null;

  const complete = components.filter(
    (component): component is { product: CommerceProduct; quantity: number } => component !== null,
  );
  const componentAmount = complete.reduce(
    (total, component) => total + component.product.price.amount * component.quantity,
    0,
  );
  const savingsAmount = componentAmount - bundle.price.amount;

  return {
    components: complete,
    componentTotal: { amount: componentAmount, currencyCode: "ils" },
    bundlePrice: bundle.price,
    savings: savingsAmount > 0 ? { amount: savingsAmount, currencyCode: "ils" } : null,
  };
}
