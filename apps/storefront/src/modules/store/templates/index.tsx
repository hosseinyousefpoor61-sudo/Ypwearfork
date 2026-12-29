"use client"

import type { ReactNode } from "react"
import type { SearchClient } from "instantsearch.js"
import { Configure, InstantSearch } from "react-instantsearch"

import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import StoreHits from "@modules/store/components/store-hits"
import StoreRefinements from "@modules/store/components/store-refinements"
import StoreSearchBox from "@modules/store/components/store-search-box"

const PRODUCT_LIMIT = 12

type StoreTemplateProps = {
  currencyCode: string
  title?: string
  titleTestId?: string
  filters?: string
  hideCategoryFilter?: boolean
  children?: ReactNode
}

const StoreTemplate = ({
  currencyCode,
  title = "همهٔ محصولات",
  titleTestId = "store-page-title",
  filters,
  hideCategoryFilter = false,
  children,
}: StoreTemplateProps) => {
  return (
    <div
      dir="rtl"
      lang="fa"
      className="py-6 content-container"
      data-testid="category-container"
    >
      <div className="mb-8 text-2xl-semi">
        <h1 data-testid={titleTestId}>{title}</h1>
      </div>

      {children}

      <div className="flex flex-col small:flex-row small:items-start">
        <InstantSearch
          indexName={PRODUCT_INDEX_NAME}
          searchClient={searchClient as unknown as SearchClient}
          routing
          future={{ preserveSharedStateOnUnmount: true }}
        >
          <Configure hitsPerPage={PRODUCT_LIMIT} filters={filters} />
          <StoreRefinements
            currencyCode={currencyCode}
            hideCategoryFilter={hideCategoryFilter}
          />
          <div className="w-full min-w-0">
            <StoreSearchBox />
            <StoreHits
              hitsPerPage={PRODUCT_LIMIT}
              currencyCode={currencyCode}
            />
          </div>
        </InstantSearch>
      </div>
    </div>
  )
}

export default StoreTemplate
