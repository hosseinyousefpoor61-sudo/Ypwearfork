const normalize = (value) => String(value ?? "").trim().toLocaleLowerCase()

const getColorOption = (product) =>
  (product.options ?? []).find((option) =>
    ["color", "colour", "رنگ"].includes(normalize(option.title))
  )

const getOptionValue = (variant, optionId) =>
  variant.options?.find((option) => option.option_id === optionId)?.value

const isPurchasable = (variant) =>
  variant.manage_inventory === false ||
  variant.allow_backorder === true ||
  (variant.manage_inventory === true &&
    (variant.inventory_quantity ?? 0) > 0)

export const getProductColorMedia = (product) => {
  const colorOption = getColorOption(product)
  if (!colorOption) return []

  return (colorOption.values ?? []).flatMap(({ value }) => {
    const matchingVariant = (product.variants ?? []).find((variant) => {
      if (
        getOptionValue(variant, colorOption.id) !== value ||
        !isPurchasable(variant)
      ) {
        return false
      }
      return (variant.images ?? []).some((image) => !!image.url)
    })
    const imageUrl = matchingVariant?.images?.find((image) => !!image.url)?.url

    return imageUrl ? [{ optionId: colorOption.id, value, imageUrl, variantId: matchingVariant.id }] : []
  })
}

export const getImagesForSelectedColor = (product, selectedVariantId) => {
  const selectedVariant = (product.variants ?? []).find(
    (variant) => variant.id === selectedVariantId
  )
  if (!selectedVariant) return product.images ?? []

  const colorOption = getColorOption(product)
  const selectedColor = colorOption
    ? getOptionValue(selectedVariant, colorOption.id)
    : undefined

  if (colorOption && selectedColor !== undefined) {
    const imageIds = new Set(
      (product.variants ?? [])
        .filter(
          (variant) =>
            getOptionValue(variant, colorOption.id) === selectedColor
        )
        .flatMap((variant) =>
          (variant.images ?? []).map((image) => image.id)
        )
    )
    const colorImages = (product.images ?? []).filter((image) =>
      imageIds.has(image.id)
    )
    if (colorImages.length) return colorImages
  }

  const variantImageIds = new Set(
    (selectedVariant.images ?? []).map((image) => image.id)
  )
  const variantImages = (product.images ?? []).filter((image) =>
    variantImageIds.has(image.id)
  )
  return variantImages.length ? variantImages : product.images ?? []
}
