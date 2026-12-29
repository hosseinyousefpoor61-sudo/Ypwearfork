export type CategoryParentUpdate = {
  parent_category_id: string | null
}

/**
 * Return the minimal parent update needed to reconcile a category with the
 * desired taxonomy. An undefined desired parent means the category is a root.
 */
export function getParentCategoryUpdate(
  existingParentId: string | null | undefined,
  desiredParentId?: string
): CategoryParentUpdate | null
