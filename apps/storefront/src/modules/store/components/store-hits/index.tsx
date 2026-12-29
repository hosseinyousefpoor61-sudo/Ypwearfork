"use client"

import type { Hit } from "instantsearch.js"
import { useEffect, useMemo, useRef, useState } from "react"
import { useHits, useInstantSearch } from "react-instantsearch"

import { sdk } from "@lib/config"
import useSearchSettled from "@lib/hooks/use-search-settled"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text } from "@modules/common/components/ui"
import ProductCardMedia from "@modules/products/components/product-preview/product-card-media"
import Thumbnail from "@modules/products/components/thumbnail"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import { HttpTypes } from "@medusajs/types"
import SearchPagination from "./pagination"
import HitPrice, { HitPricing } from "./price"

type ProductHit = Hit<
  {
    title: string | null
    handle: string | null
    thumbnail: string | null
  } & HitPricing
>

type StoreHitsProps = {
  hitsPerPage: number
  currencyCode: string
}

const PRODUCT_CARD_FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*variants.images,*variants.options,*images,*options.values"

const StoreHits = ({ hitsPerPage, currencyCode }: StoreHitsProps) => {
  const { items } = useHits<ProductHit>()
  const { status, error, indexUiState } = useInstantSearch()
  const { isSearching, hasNoResultsYet } = useSearchSettled()
  const [productsById, setProductsById] = useState<
    Record<string, HttpTypes.StoreProduct>
  >({})
  const hitIds = useMemo(
    () => items.map((hit) => hit.objectID).filter(Boolean),
    [items]
  )

  // Fetch the current page's product details in one request. Search-index hits
  // intentionally stay small; live variant inventory and variant-linked images
  // come from Medusa so swatches never rely on stale indexed stock values.
  useEffect(() => {
    let active = true

    if (!hitIds.length) {
      setProductsById({})
      return () => {
        active = false
      }
    }

    setProductsById({})

    sdk.client
      .fetch<{ products: HttpTypes.StoreProduct[] }>("/store/products", {
        method: "GET",
        query: {
          id: hitIds,
          limit: hitIds.length,
          fields: PRODUCT_CARD_FIELDS,
        },
      })
      .then(({ products }) => {
        if (!active) return
        setProductsById(
          Object.fromEntries(products.map((product) => [product.id, product]))
        )
      })
      .catch((fetchError) => {
        if (active) {
          console.error("Failed to load search product variants", fetchError)
        }
      })

    return () => {
      active = false
    }
  }, [hitIds])

  const { page, ...refinements } = indexUiState
  const currentPage = page ?? 1
  const refinementKey = JSON.stringify(refinements)

  const settled = useRef({ page: currentPage, refinementKey })

  useEffect(() => {
    if (!isSearching) {
      settled.current = { page: currentPage, refinementKey }
    }
  }, [isSearching, currentPage, refinementKey])

  const isPagingOnly =
    refinementKey === settled.current.refinementKey &&
    currentPage !== settled.current.page

  const showSkeleton = hasNoResultsYet || (isSearching && isPagingOnly)

  if (status === "error") {
    return (
      <Text
        dir="rtl"
        className="py-16 text-center text-ui-fg-error"
        data-testid="products-error"
      >
        بارگذاری محصولات انجام نشد
        {error?.message ? `: ${error.message}` : "."}
      </Text>
    )
  }

  return (
    <>
      {showSkeleton ? (
        <SkeletonProductGrid numberOfProducts={hitsPerPage} />
      ) : !items.length ? (
        <Text
          dir="rtl"
          className="py-16 text-center text-ui-fg-subtle"
          data-testid="no-products"
        >
          محصولی با این فیلترها پیدا نشد.
        </Text>
      ) : (
        <ul
          className="grid grid-cols-2 w-full small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-8"
          data-testid="products-list"
        >
          {items.map((hit) =>
            hit.handle ? (
              <li key={hit.objectID}>
                <div className="group" data-testid="product-wrapper">
                  {productsById[hit.objectID] ? (
                    <ProductCardMedia product={productsById[hit.objectID]} />
                  ) : (
                    <LocalizedClientLink
                      href={`/products/${hit.handle}`}
                      className="block"
                    >
                      <Thumbnail thumbnail={hit.thumbnail} size="full" />
                    </LocalizedClientLink>
                  )}
                  <div className="flex txt-compact-medium mt-4 justify-between gap-2">
                    <LocalizedClientLink
                      href={`/products/${hit.handle}`}
                      className="min-w-0"
                    >
                      <Text
                        className="text-ui-fg-subtle"
                        data-testid="product-title"
                      >
                        {hit.title}
                      </Text>
                    </LocalizedClientLink>
                    <HitPrice hit={hit} currencyCode={currencyCode} />
                  </div>
                </div>
              </li>
            ) : null
          )}
        </ul>
      )}
      <SearchPagination />
    </>
  )
}

export default StoreHits
