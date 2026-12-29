const isPurchasable = (variant) =>
  !variant.manage_inventory ||
  !!variant.allow_backorder ||
  (variant.inventory_quantity ?? 0) > 0

const getVariantOptions = (variant) =>
  (variant.options ?? []).reduce((result, option) => {
    if (option.option_id) result[option.option_id] = option.value
    return result
  }, {})

/**
 * Returns option values backed by a purchasable real variant, constrained by
 * the selected values of every other option. No synthetic combinations arise.
 */
export const getAvailableOptionValues = (product, selectedOptions = {}) => {
  const variants = (product.variants ?? []).map((variant) => ({
    purchasable: isPurchasable(variant),
    options: getVariantOptions(variant),
  }))

  return (product.options ?? []).reduce((available, option) => {
    available[option.id] = (option.values ?? [])
      .map(({ value }) => value)
      .filter((candidate) =>
        variants.some(({ purchasable, options }) => {
          if (!purchasable || options[option.id] !== candidate) return false
          return (product.options ?? []).every((otherOption) => {
            if (otherOption.id === option.id) return true
            const selectedValue = selectedOptions[otherOption.id]
            return selectedValue === undefined || options[otherOption.id] === selectedValue
          })
        })
      )
    return available
  }, {})
}
