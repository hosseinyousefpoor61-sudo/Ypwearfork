import type { HttpTypes } from "@medusajs/types"

export type SelectedOptions = Record<string, string | undefined>

export declare const getAvailableOptionValues: (
  product: HttpTypes.StoreProduct,
  selectedOptions?: SelectedOptions
) => Record<string, string[]>
