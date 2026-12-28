import type { HttpTypes } from "@medusajs/types"

export type ProductColorMedia = {
  optionId: string
  value: string
  imageUrl: string
}

export function getProductColorMedia(
  product: HttpTypes.StoreProduct
): ProductColorMedia[]

export function getImagesForSelectedColor(
  product: HttpTypes.StoreProduct,
  selectedVariantId?: string
): HttpTypes.StoreProductImage[]
