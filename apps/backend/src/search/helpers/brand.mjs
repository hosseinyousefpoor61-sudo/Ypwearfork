/**
 * Product brands are stored explicitly in product metadata. Tags remain
 * generic labels and must not be presented as brands.
 */
export function toBrandFacet(metadata) {
  const brand = metadata?.brand

  if (typeof brand !== "string") {
    return []
  }

  const normalizedBrand = brand.trim()
  return normalizedBrand ? [normalizedBrand] : []
}
