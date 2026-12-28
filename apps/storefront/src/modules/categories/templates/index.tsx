import { notFound } from "next/navigation"
import { Suspense } from "react"

import InteractiveLink from "@modules/common/components/interactive-link"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"

export default function CategoryTemplate({
  category,
  sortBy,
  page,
  countryCode,
  optionValueIds,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  if (!category || !countryCode) notFound()

  const parents = [] as HttpTypes.StoreProductCategory[]

  const getParents = (category: HttpTypes.StoreProductCategory) => {
    if (category.parent_category) {
      parents.push(category.parent_category)
      getParents(category.parent_category)
    }
  }

  getParents(category)

  return (
    <div
      className="flex flex-col small:flex-row small:items-start py-6 content-container"
      data-testid="category-container"
    >
      <RefinementList
        sortBy={sort}
        data-testid="sort-by-container"
        hideOptionsPicker
      />
      <div className="w-full min-w-0">
        <nav aria-label="مسیر دسته‌بندی" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-ui-fg-subtle">
          <LocalizedClientLink href="/" className="hover:text-ui-fg-base">خانه</LocalizedClientLink>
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
          <span aria-current="page" className="font-medium text-ui-fg-base">{category.name}</span>
        </nav>
        <header className="mb-6">
          <h1 data-testid="category-page-title" className="text-2xl-semi">{category.name}</h1>
          {category.description && (
            <p className="mt-2 max-w-3xl text-base-regular text-ui-fg-subtle">{category.description}</p>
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
                    <span className="font-medium text-ui-fg-base group-hover:underline">{child.name}</span>
                    {child.description && (
                      <span className="mt-1 line-clamp-2 text-xs text-ui-fg-subtle">{child.description}</span>
                    )}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </section>
        )}
        <Suspense
          fallback={
            <SkeletonProductGrid
              numberOfProducts={category.products?.length ?? 8}
            />
          }
        >
          <PaginatedProducts
            sortBy={sort}
            page={pageNumber}
            categoryId={category.id}
            countryCode={countryCode}
            optionValueIds={optionValueIds}
          />
        </Suspense>
      </div>
    </div>
  )
}
