import { HttpTypes } from "@medusajs/types"
import { canFulfillVariantQuantity } from "./stock-validation.mjs"

export const isVariantInStock = (
  variant: HttpTypes.StoreProductVariant | undefined
) => !!variant && canFulfillVariantQuantity(variant, 1)
