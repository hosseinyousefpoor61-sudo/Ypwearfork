/**
 * Build a nested category tree from the flat Medusa category response.
 * Categories with a missing parent are not promoted to roots; this avoids
 * presenting broken references as top-level navigation.
 */
export function buildCategoryTree(categories = []) {
  const nodes = new Map(
    categories.map((category) => [
      category.id,
      { ...category, category_children: [] },
    ])
  )

  const roots = []

  for (const category of categories) {
    const node = nodes.get(category.id)
    const parentId = category.parent_category_id ?? category.parent_category?.id

    if (!parentId) {
      roots.push(node)
      continue
    }

    const parent = nodes.get(parentId)
    if (parent) {
      parent.category_children.push(node)
    }
  }

  return roots
}
