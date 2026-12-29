"use client"

import { useCallback, useMemo } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import CategoryFilterDrawer from "./category-filter-drawer"
import {
  serializeFacetQuery,
  type CategoryFacetGroup,
} from "@lib/util/category-filter-data.mjs"

const QUERY_KEY = "facet"

export default function CategoryUrlFilters({
  groups,
  unavailable,
}: {
  groups: CategoryFacetGroup[]
  unavailable?: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const selected = useMemo(() => {
    const allowed = new Map(groups.map(({ key, values }) => [key, new Set(values)]))
    const result: Record<string, string[]> = {}
    for (const entry of searchParams.getAll(QUERY_KEY)) {
      const split = entry.indexOf("=")
      if (split < 1) continue
      const key = entry.slice(0, split)
      const value = entry.slice(split + 1)
      if (!allowed.get(key)?.has(value)) continue
      result[key] = [...new Set([...(result[key] || []), value])]
    }
    return result
  }, [groups, searchParams])

  const apply = useCallback((selection: Record<string, string[]>) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete(QUERY_KEY)
    params.delete("page")
    serializeFacetQuery(selection).forEach((entry) => params.append(QUERY_KEY, entry))
    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname)
  }, [pathname, router, searchParams])

  const clear = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete(QUERY_KEY)
    params.delete("optionValueIds")
    params.delete("page")
    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname)
  }, [pathname, router, searchParams])

  return (
    <CategoryFilterDrawer
      groups={groups}
      selected={selected}
      onApply={apply}
      onClear={clear}
      unavailable={unavailable}
    />
  )
}
