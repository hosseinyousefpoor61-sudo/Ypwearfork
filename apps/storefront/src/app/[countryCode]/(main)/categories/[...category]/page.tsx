import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getCategoryByHandle } from "@lib/data/categories"
import { parseOptionValueIds } from "@lib/util/product-option-filters"
import CategoryTemplate from "@modules/categories/templates"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

type Props = {
  params: Promise<{ category: string[]; countryCode: string }>
  searchParams: Promise<
    Record<string, string | string[] | undefined> & {
      sortBy?: SortOptions
      page?: string
      optionValueIds?: string | string[]
      facet?: string | string[]
    }
  >
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category } = await props.params
  try {
    const productCategory = await getCategoryByHandle(category)
    const title = `${productCategory.name} | Medusa Store`
    return {
      title,
      description: productCategory.description ?? `${title} category.`,
      alternates: { canonical: category.join("/") },
    }
  } catch {
    notFound()
  }
}

export default async function CategoryPage(props: Props) {
  const [searchParams, params] = await Promise.all([props.searchParams, props.params])
  const productCategory = await getCategoryByHandle(params.category)
  if (!productCategory) notFound()

  return (
    <CategoryTemplate
      category={productCategory}
      sortBy={searchParams.sortBy}
      page={searchParams.page}
      countryCode={params.countryCode}
      optionValueIds={parseOptionValueIds(searchParams)}
      facetQuery={searchParams.facet}
    />
  )
}
