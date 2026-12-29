import { notFound } from "next/navigation"
import { Suspense } from "react"

import { HttpTypes } from "@medusajs/types"
import { listCategoryProductCatalog } from "@lib/data/products"
import { OptionValueIds } from "@lib/util/product-option-filters"
import {
  extractCategoryFacets,
  filterCategoryProducts,
  paginateProducts,
  parseFacetQuery,
  type CategoryFacetGroup,
} from "@lib/util/category-filter-data.mjs"
import { sortProducts } from "@lib/util/sort-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"

export default async function CategoryTemplate({
  category,
  sortBy,
  page,
  countryCode,
  optionValueIds,
  facetQuery,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
  facetQuery?: string | string[]
}) {
  if (!category || !countryCode) notFound()

  const pageNumber = page ? Number.parseInt(page, 10) : 1
  const sort = sortBy || "created_at"
  const catalog = await listCategoryProductCatalog({
    categoryId: category.id,
    countryCode,
  })
  const products = catalog.status === "complete" ? catalog.products : []
  const legacyFiltered = filterCategoryProducts(products, {}, optionValueIds)
  const baseFacets = extractCategoryFacets(legacyFiltered)
  const facetEntries = Array.isArray(facetQuery)
    ? facetQuery
    : facetQuery
      ? [facetQuery]
      : []
  const selected =
    catalog.status === "complete"
      ? parseFacetQuery(facetEntries, baseFacets)
      : {}
  const facets: CategoryFacetGroup[] =
    catalog.status === "complete"
      ? extractCategoryFacets(legacyFiltered, selected)
      : []
  const categoryResult =
    catalog.status === "complete"
      ? paginateProducts(
          sortProducts(
            filterCategoryProducts(products, selected, optionValueIds),
            sort
          ),
          pageNumber,
          12
        )
      : undefined

  const parents: HttpTypes.StoreProductCategory[] = []
  const collectParents = (item: HttpTypes.StoreProductCategory) => {
    if (item.parent_category) {
      parents.push(item.parent_category)
      collectParents(item.parent_category)
    }
  }
  collectParents(category)

  return (
    <div
      dir="rtl"
      className="flex flex-col py-6 small:flex-row small:items-start content-container"
      data-testid="category-container"
    >
      <RefinementList
        sortBy={sort}
        data-testid="sort-by-container"
        hideOptionsPicker
        categoryFacetGroups={facets}
        categoryFacetsUnavailable={catalog.status !== "complete"}
      />
      <div className="w-full min-w-0">
        <nav
          aria-label="مسیر دسته‌بندی"
          className="mb-4 flex flex-wrap items-center gap-2 text-sm text-ui-fg-subtle"
        >
          <LocalizedClientLink href="/" className="hover:text-ui-fg-base">
            خانه
          </LocalizedClientLink>
          <span aria-hidden="true">/</span>
          {parents.map((parent) => (
            <span key={parent.id} className="inline-flex items-center gap-2">
              <LocalizedClientLink
                className="hover:text-ui-fg-base"
                href={`/categories/${parent.handle}`}
              >
                {parent.name}
              </LocalizedClientLink>
              <span aria-hidden="true">/</span>
            </span>
          ))}
          <span aria-current="page" className="font-medium text-ui-fg-base">
            {category.name}
          </span>
        </nav>
        <header className="mb-6">
          <h1 data-testid="category-page-title" className="text-2xl-semi">
            {category.name}
          </h1>
          {category.description && (
            <p className="mt-2 max-w-3xl text-base-regular text-ui-fg-subtle">
              {category.description}
            </p>
          )}
        </header>
        {!!category.category_children?.length && (
          <section aria-label="دسته‌بندی‌های زیرمجموعه" className="mb-8">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {category.category_children.map((child) => (
                <li key={child.id}>
                  <LocalizedClientLink
                    href={`/categories/${child.handle}`}
                    className="group flex min-h-20 h-full flex-col justify-center border border-ui-border-base bg-ui-bg-subtle px-4 py-3 transition-colors hover:border-ui-border-interactive hover:bg-ui-bg-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-border-interactive"
                  >
                    <span className="font-medium text-ui-fg-base group-hover:underline">
                      {child.name}
                    </span>
                    {child.description && (
                      <span className="mt-1 line-clamp-2 text-xs text-ui-fg-subtle">
                        {child.description}
                      </span>
                    )}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </section>
        )}
        {catalog.status !== "complete" ? (
          <p className="py-8 text-center text-sm text-ui-fg-subtle" role="status">
            فیلترها و محصولات این دسته‌بندی در دسترس نیستند.
          </p>
        ) : categoryResult?.count === 0 ? (
          <p className="py-8 text-center text-sm text-ui-fg-subtle" role="status">
            محصولی با این ویژگی‌ها پیدا نشد.
          </p>
        ) : (
          <Suspense
            fallback={
              <SkeletonProductGrid
                numberOfProducts={category.products?.length ?? 8}
              />
            }
          >
            <PaginatedProducts
              sortBy={sort}
              page={categoryResult?.page ?? 1}
              categoryId={category.id}
              countryCode={countryCode}
              optionValueIds={optionValueIds}
              categoryResult={{
                products: categoryResult?.products ?? [],
                count: categoryResult?.count ?? 0,
              }}
            />
          </Suspense>
        )}
      </div>
    </div>
  )
}
