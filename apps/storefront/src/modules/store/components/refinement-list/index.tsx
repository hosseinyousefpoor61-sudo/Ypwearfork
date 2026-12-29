"use client"

import { useCallback, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import CategoryUrlFilters from "@modules/categories/components/category-url-filters"
import type { CategoryFacetGroup } from "@lib/util/category-filter-data.mjs"
import {
  OPTION_VALUE_QUERY_KEY,
  parseOptionValueIds,
} from "@lib/util/product-option-filters"
import OptionsPicker from "./options-picker"
import SortProducts, { SortOptions } from "./sort-products"

type RefinementListProps = {
  sortBy: SortOptions
  search?: boolean
  hideOptionsPicker?: boolean
  categoryFacetGroups?: CategoryFacetGroup[]
  categoryFacetsUnavailable?: boolean
  "data-testid"?: string
}

const RefinementList = ({
  sortBy,
  hideOptionsPicker = false,
  categoryFacetGroups,
  categoryFacetsUnavailable = false,
  "data-testid": dataTestId,
}: RefinementListProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const updateQueryParams = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString())
      updater(params)
      params.delete("page")
      const query = params.toString()
      router.push(query ? `${pathname}?${query}` : pathname)
    },
    [pathname, router, searchParams]
  )

  const setQueryParam = (name: string, value: string) =>
    updateQueryParams((params) => params.set(name, value))
  const selectedOptionValueIds = useMemo(
    () => parseOptionValueIds(searchParams),
    [searchParams]
  )
  const setOptionValueIds = (valueIds: string[]) =>
    updateQueryParams((params) => {
      params.delete(OPTION_VALUE_QUERY_KEY)
      valueIds.forEach((id) => params.append(OPTION_VALUE_QUERY_KEY, id))
    })

  return (
    <div className="mb-8 flex flex-col gap-6 py-4 pl-6 small:ml-[1.675rem] small:min-w-[250px] small:px-0">
      <SortProducts
        sortBy={sortBy}
        setQueryParams={setQueryParam}
        data-testid={dataTestId}
      />
      {categoryFacetGroups && (
        <CategoryUrlFilters
          groups={categoryFacetGroups}
          unavailable={categoryFacetsUnavailable}
        />
      )}
      {!hideOptionsPicker && (
        <OptionsPicker
          selectedValueIds={selectedOptionValueIds}
          setOptionValueIds={setOptionValueIds}
        />
      )}
    </div>
  )
}

export default RefinementList
