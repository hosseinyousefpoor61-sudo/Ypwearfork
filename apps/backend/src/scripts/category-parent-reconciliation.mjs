/**
 * Return the minimal parent update needed to reconcile a category with the
 * desired taxonomy. An undefined desired parent means the category is a root.
 */
export function getParentCategoryUpdate(existingParentId, desiredParentId) {
  const existing = existingParentId ?? null
  const desired = desiredParentId ?? null

  if (existing === desired) {
    return null
  }

  return { parent_category_id: desired }
}
