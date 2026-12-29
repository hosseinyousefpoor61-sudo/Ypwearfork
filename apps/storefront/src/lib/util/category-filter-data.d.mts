import type { HttpTypes } from "@medusajs/types"

export type CategoryFacetGroup = {
  key: string
  label: string
  values: string[]
}

export function variantAvailability(variant: unknown): "unknown"
export function extractCategoryFacets(
  products: HttpTypes.StoreProduct[],
  selected?: Record<string, string[]>
): CategoryFacetGroup[]
export function filterCategoryProducts(
  products: HttpTypes.StoreProduct[],
  selected?: Record<string, string[]>,
  optionValueIds?: string[]
): HttpTypes.StoreProduct[]
export function parseFacetQuery(
  raw: string[],
  facets: CategoryFacetGroup[]
): Record<string, string[]>
export function serializeFacetQuery(
  selected: Record<string, string[]>
): string[]
export function paginateProducts(
  products: HttpTypes.StoreProduct[],
  page: number,
  limit: number
): {
  products: HttpTypes.StoreProduct[]
  count: number
  page: number
  totalPages: number
}
export function getStoreOffset(pageParam: number, limit: number): number
export function collectCategoryPages(
  fetchPage: (offset: number, limit: number) => Promise<{
    products: HttpTypes.StoreProduct[]
    count: number
  }>,
  options?: { pageSize?: number; maxPages?: number }
): Promise<
  | { status: "complete"; products: HttpTypes.StoreProduct[]; count: number }
  | { status: "incomplete" | "error"; reason: string; products: [] }
>
