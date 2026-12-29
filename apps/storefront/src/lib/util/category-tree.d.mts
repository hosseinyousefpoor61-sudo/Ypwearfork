import type { HttpTypes } from "@medusajs/types"

export type CategoryTreeNode = Omit<
  HttpTypes.StoreProductCategory,
  "category_children"
> & {
  category_children: CategoryTreeNode[]
}

export function buildCategoryTree(
  categories?: HttpTypes.StoreProductCategory[]
): CategoryTreeNode[]
