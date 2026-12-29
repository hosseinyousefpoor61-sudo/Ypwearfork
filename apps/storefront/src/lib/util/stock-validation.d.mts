export function canFulfillVariantQuantity(
  variant: {
    manage_inventory?: boolean | null
    allow_backorder?: boolean | null
    inventory_quantity?: number | null
  },
  quantity: number
): boolean
