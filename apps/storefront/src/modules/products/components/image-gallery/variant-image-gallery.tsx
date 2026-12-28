"use client"

import { HttpTypes } from "@medusajs/types"
import { getImagesForSelectedColor } from "@lib/util/product-color-media.mjs"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import ImageGallery from "."

/**
 * Shows all images assigned to the selected color, across its size variants.
 * Product pages are statically rendered, so the filter is applied after hydration.
 */
const VariantImageGallery = ({
  product,
}: {
  product: HttpTypes.StoreProduct
}) => {
  const searchParams = useSearchParams()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => setIsMounted(true), [])

  const variantId = isMounted ? searchParams.get("v_id") ?? undefined : undefined
  const images = useMemo(
    () => getImagesForSelectedColor(product, variantId),
    [product, variantId]
  )

  return <ImageGallery images={images} />
}

export default VariantImageGallery
