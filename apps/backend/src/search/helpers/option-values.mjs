export type ProductVariantOptionRow = {
  value?: string | null;
  option?: { title?: string | null } | null;
} | null;

export type ProductVariantFacetRow = {
  id?: string | null;
  manage_inventory?: boolean | null;
  allow_backorder?: boolean | null;
  options?: ProductVariantOptionRow[] | null;
} | null;

export type VariantAvailability = Record<string, number>;

/**
 * Index only options that belong to a real purchasable variant. A product's
 * global option dictionary can contain values with no actual variant or stock.
 */
export function toOptionValues(
  variants: ProductVariantFacetRow[] | null | undefined,
  availabilityByVariant: VariantAvailability = {},
): string[] {
  const flattened = (variants ?? []).flatMap((variant) => {
    if (!variant?.id) return [];
    const isPurchasable =
      variant.manage_inventory === false ||
      variant.allow_backorder === true ||
      (variant.manage_inventory === true &&
        (availabilityByVariant[variant.id] ?? 0) > 0);
    if (!isPurchasable) return [];

    return (variant.options ?? []).flatMap((optionValue) => {
      const title = optionValue?.option?.title?.trim();
      const value = optionValue?.value?.trim();
      return title && value ? [`${title}:${value}`] : [];
    });
  });
  return Array.from(new Set(flattened));
}
