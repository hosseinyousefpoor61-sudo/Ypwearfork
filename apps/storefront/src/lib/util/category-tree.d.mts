import type { HttpTypes } from "@medusajs/types"

export function buildCategoryTree(
  categories?: HttpTypes.StoreProductCategory[]
): Array<HttpTypes.StoreProductCategory & { category_children: HttpTypes.StoreProductCategory[] }>
