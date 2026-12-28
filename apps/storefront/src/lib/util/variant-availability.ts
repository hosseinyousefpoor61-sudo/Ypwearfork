import { HttpTypes } from "@medusajs/types"
import { isVariantInStock } from "@lib/util/inventory"

export type SelectedOptions = Record<string, string | undefined>

/**
 * Returns only option values that participate in at least one purchasable
 * variant while respecting the currently selected values of the other options.
 * This deliberately uses real Medusa variants instead of a color/size Cartesian
 * product, so impossible combinations can never become selectable.
 */
export const getAvailableOptionValues = (
  product: HttpTypes.StoreProduct,
  selectedOptions: SelectedOptions
): Record<string, string[]> => {
  const available: Record<string, string[]> = {}
  const variants = product.variants ?? []

  for (const option of product.options ?? []) {
    const values = (option.values ?? []).map((value) => value.value)

    available[option.id] = values.filter((candidate) =>
      variants.some((variant) => {
        if (!isVariantInStock(variant)) return false

        const variantOptions = variant.options?.reduce<Record<string, string>>(
          (result, variantOption) => {
            if (variantOption.option_id) {
              result[variantOption.option_id] = variantOption.value
            }
            return result
          },
          {}
        )

        if (variantOptions?.[option.id] !== candidate) return false

        return (product.options ?? []).every((otherOption) => {
          if (otherOption.id === option.id) return true
          const selectedValue = selectedOptions[otherOption.id]
          return (
            selectedValue === undefined ||
            variantOptions?.[otherOption.id] === selectedValue
          )
        })
      })
    )
  }

  return available
}
