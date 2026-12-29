"use client"

import { getProductColorMedia } from "@lib/util/product-color-media.mjs"
import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import { useMemo, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

type ProductCardMediaProps = {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
}

const ProductCardMedia = ({
  product,
  isFeatured,
}: ProductCardMediaProps) => {
  const colorMedia = useMemo(() => getProductColorMedia(product), [product])
  const [selectedColor, setSelectedColor] = useState<string>()
  const selectedMedia = colorMedia.find(
    (color) => color.value === selectedColor
  )

  return (
    <div className="flex flex-col gap-y-2">
      <LocalizedClientLink
        href={`/products/${product.handle}${selectedMedia?.variantId ? `?v_id=${encodeURIComponent(selectedMedia.variantId)}` : ""}`}
        className="block"
        aria-label={`مشاهده محصول ${product.title}`}
      >
        <Thumbnail
          thumbnail={selectedMedia?.imageUrl ?? product.thumbnail}
          images={product.images}
          alt={product.title}
          size="full"
          isFeatured={isFeatured}
        />
      </LocalizedClientLink>

      {colorMedia.length > 1 && (
        <div
          dir="rtl"
          className="flex items-center justify-start gap-2 px-1"
          role="group"
          aria-label="انتخاب رنگ محصول"
          data-testid="product-color-swatches"
        >
          {colorMedia.map((color) => {
            const isSelected = selectedColor === color.value

            return (
              <button
                key={color.value}
                type="button"
                onClick={() => setSelectedColor(color.value)}
                aria-label={`نمایش رنگ ${color.value}`}
                aria-pressed={isSelected}
                title={color.value}
                data-testid="product-color-swatch"
                className={`relative h-8 w-8 shrink-0 overflow-hidden rounded-full border bg-ui-bg-subtle transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-fg-base focus-visible:ring-offset-2 ${
                  isSelected
                    ? "border-ui-fg-base ring-2 ring-ui-fg-base ring-offset-2"
                    : "border-ui-border-base hover:border-ui-fg-subtle"
                }`}
              >
                <Image
                  src={color.imageUrl}
                  alt=""
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ProductCardMedia
