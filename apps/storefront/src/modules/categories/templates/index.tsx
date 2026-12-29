import { notFound } from "next/navigation"

import { getRegion } from "@lib/data/regions"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import StoreTemplate from "@modules/store/templates"

export default async function CategoryTemplate({
  category,
  countryCode,
}: {
  category: HttpTypes.StoreProductCategory
  countryCode: string
}) {
  if (!category || !countryCode) notFound()

  const region = await getRegion(countryCode)

  if (!region) notFound()

  const parents = [] as HttpTypes.StoreProductCategory[]

  const getParents = (currentCategory: HttpTypes.StoreProductCategory) => {
    if (currentCategory.parent_category) {
      parents.push(currentCategory.parent_category)
      getParents(currentCategory.parent_category)
    }
  }

  getParents(category)

  return (
    <StoreTemplate
      currencyCode={region.currency_code}
      title={category.name}
      titleTestId="category-page-title"
      filters={`category_ids:${JSON.stringify(category.id)}`}
      hideCategoryFilter
    >
      <div className="mb-8">
        <div className="mb-5 flex flex-wrap items-center gap-3 text-small-regular text-ui-fg-subtle">
          {parents.map((parent) => (
            <span key={parent.id} className="flex items-center gap-3">
              <LocalizedClientLink
                className="hover:text-ui-fg-base"
                href={`/categories/${parent.handle}`}
                data-testid="category-breadcrumb-link"
              >
                {parent.name}
              </LocalizedClientLink>
              <span aria-hidden="true">/</span>
            </span>
          ))}
          <span className="text-ui-fg-base">{category.name}</span>
        </div>

        {category.description && (
          <p className="mb-6 text-base-regular text-ui-fg-subtle">
            {category.description}
          </p>
        )}

        {!!category.category_children?.length && (
          <nav
            aria-label="زیر‌دسته‌بندی‌ها"
            className="-mx-1 overflow-x-auto px-1 pb-2"
            data-testid="category-subnavigation"
          >
            <ul className="flex w-max min-w-full flex-nowrap gap-2">
              {category.category_children.map((child) => (
                <li key={child.id} className="shrink-0">
                  <LocalizedClientLink
                    href={`/categories/${child.handle}`}
                    className="inline-flex min-h-10 items-center rounded-full border border-ui-border-base px-4 py-2 text-small-regular text-ui-fg-base transition-colors hover:border-ui-fg-base hover:bg-ui-bg-subtle"
                  >
                    {child.name}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </StoreTemplate>
  )
}
