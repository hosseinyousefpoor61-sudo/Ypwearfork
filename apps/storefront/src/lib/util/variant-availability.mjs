const isPurchasable = (variant) =>
  variant.manage_inventory === false ||
  variant.allow_backorder === true ||
  (variant.manage_inventory === true &&
    (variant.inventory_quantity ?? 0) > 0)

const getVariantOptions = (variant) =>
  (variant.options ?? []).reduce((result, option) => {
    if (option.option_id) result[option.option_id] = option.value
    return result
  }, {})

/**
 * Returns values backed by at least one purchasable real variant.
 * A value remains selectable when it requires another option to change;
 * getVariantForOptionSelection then resolves the complete selection to a
 * valid purchasable combination instead of trapping the customer.
 */
export const getAvailableOptionValues = (product) => {
  const purchasableVariants = (product.variants ?? [])
    .filter(isPurchasable)
    .map(getVariantOptions)

  return (product.options ?? []).reduce((available, option) => {
    available[option.id] = (option.values ?? [])
      .map(({ value }) => value)
      .filter((candidate) =>
        purchasableVariants.some((options) => options[option.id] === candidate)
      )
    return available
  }, {})
}

/**
 * Resolves a newly selected option value to a real purchasable variant.
 * Prefer preserving the customer's other selections; if that combination
 * does not exist, fall back to the first purchasable variant with the value.
 */
export const getVariantForOptionSelection = (
  product,
  selectedOptions = {},
  optionId,
  value
) => {
  const candidates = (product.variants ?? []).filter((variant) => {
    if (!isPurchasable(variant)) return false
    return getVariantOptions(variant)[optionId] === value
  })

  if (!candidates.length) return undefined

  const otherSelectedOptions = Object.entries(selectedOptions).filter(
    ([selectedOptionId]) => selectedOptionId !== optionId
  )

  return candidates.reduce((best, candidate) => {
    if (!best) return candidate

    const candidateOptions = getVariantOptions(candidate)
    const bestOptions = getVariantOptions(best)
    const candidateMatches = otherSelectedOptions.filter(
      ([id, selectedValue]) => candidateOptions[id] === selectedValue
    ).length
    const bestMatches = otherSelectedOptions.filter(
      ([id, selectedValue]) => bestOptions[id] === selectedValue
    ).length

    return candidateMatches > bestMatches ? candidate : best
  }, undefined)
}
