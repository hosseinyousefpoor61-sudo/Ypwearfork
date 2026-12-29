import type { HttpTypes } from "@medusajs/types"

export type SelectedOptions = Record<string, string | undefined>

export declare const getAvailableOptionValues: (
  product: HttpTypes.StoreProduct,
  selectedOptions?: SelectedOptions
) => Record<string, string[]>

export declare const getVariantForOptionSelection: (
  product: HttpTypes.StoreProduct,
  selectedOptions: SelectedOptions,
  optionId: string,
  value: string
) => HttpTypes.StoreProductVariant | undefined
