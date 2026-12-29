import { Text } from "@modules/common/components/ui"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PreviewPrice from "./price"
import ProductCardMedia from "./product-card-media"

export default async function ProductPreview({
  product,
  isFeatured,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({
    product,
  })

  return (
    <div data-testid="product-wrapper" className="group">
      <ProductCardMedia product={product} isFeatured={isFeatured} />
      <div className="flex txt-compact-medium mt-4 justify-between">
        <LocalizedClientLink
          href={`/products/${product.handle}`}
          className="min-w-0"
        >
          <Text className="text-ui-fg-subtle" data-testid="product-title">
            {product.title}
          </Text>
        </LocalizedClientLink>
        <div className="flex items-center gap-x-2">
          {cheapestPrice && <PreviewPrice price={cheapestPrice} />}
        </div>
      </div>
    </div>
  )
}
