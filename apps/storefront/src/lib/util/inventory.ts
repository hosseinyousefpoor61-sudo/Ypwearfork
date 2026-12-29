import { HttpTypes } from "@medusajs/types"

export const isVariantInStock = (
  variant: HttpTypes.StoreProductVariant | undefined
) =>
  !!variant &&
  (variant.manage_inventory === false ||
    variant.allow_backorder === true ||
    (variant.manage_inventory === true &&
      (variant.inventory_quantity ?? 0) > 0))
