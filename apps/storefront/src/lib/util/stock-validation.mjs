export function canFulfillVariantQuantity(variant, quantity) {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    return false
  }

  return (
    variant.manage_inventory === false ||
    variant.allow_backorder === true ||
    (variant.manage_inventory === true &&
      (variant.inventory_quantity ?? 0) >= quantity)
  )
}
