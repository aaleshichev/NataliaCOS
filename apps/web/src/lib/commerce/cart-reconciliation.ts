export type StoredCartLine = {
  handle: string;
  quantity: number;
  variantId: string;
};

export type CartVariantContract = Pick<StoredCartLine, "handle" | "variantId">;

export function reconcileCartLines(
  items: readonly StoredCartLine[],
  validVariants: readonly CartVariantContract[],
): StoredCartLine[] {
  const validHandleByVariant = new Map(
    validVariants.map(({ handle, variantId }) => [variantId, handle] as const),
  );

  return items.filter(({ handle, variantId }) => validHandleByVariant.get(variantId) === handle);
}

export function cartLinesMatch(left: readonly StoredCartLine[], right: readonly StoredCartLine[]) {
  return (
    left.length === right.length &&
    left.every(
      (line, index) =>
        line.handle === right[index]?.handle &&
        line.quantity === right[index]?.quantity &&
        line.variantId === right[index]?.variantId,
    )
  );
}
