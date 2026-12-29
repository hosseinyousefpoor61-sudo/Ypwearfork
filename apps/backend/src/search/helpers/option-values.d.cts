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

export function toOptionValues(
  variants: ProductVariantFacetRow[] | null | undefined,
  availabilityByVariant?: VariantAvailability
): string[];

export function toVariantCombinations(
  variants: ProductVariantFacetRow[] | null | undefined,
  availabilityByVariant?: VariantAvailability
): string[];
