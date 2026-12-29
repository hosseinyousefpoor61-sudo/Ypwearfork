const knownFacets = {
  color: { label: "رنگ", aliases: ["color", "colour", "رنگ"] },
  size: { label: "سایز", aliases: ["size", "سایز"] },
  material: { label: "جنس", aliases: ["material", "fabric", "جنس"] },
  style: { label: "مدل", aliases: ["style", "مدل"] },
  length: { label: "قد", aliases: ["length", "قد"] },
  fit: { label: "فرم", aliases: ["fit", "فرم"] },
  sleeve_type: { label: "نوع آستین", aliases: ["sleeve type", "sleeve_type", "نوع آستین"] },
  sleeve_length: { label: "طول آستین", aliases: ["sleeve length", "sleeve_length", "طول آستین"] },
  waistline: { label: "خط کمر", aliases: ["waist", "waistline", "خط کمر"] },
  elasticity: { label: "کشسانی", aliases: ["elasticity", "کشسانی"] },
}

const normalizeTitle = (title = "") =>
  title.trim().toLocaleLowerCase().replace(/[\s_-]+/g, " ")

const optionKey = (title = "") => {
  const normalized = normalizeTitle(title)
  const match = Object.entries(knownFacets).find(([, facet]) =>
    facet.aliases.some((alias) => normalizeTitle(alias) === normalized)
  )
  return match?.[0] || `option:${normalized}`
}

const variantOptions = (variant) => (variant.options || [])
  .filter((option) => {
    const title = option?.option?.title || option?.title || ""
    return typeof option?.value === "string" && option.value.trim() && title.trim()
  })
  .map((option) => {
    const title = option.option?.title || option.title || ""
    const key = optionKey(title)
    return { key, label: knownFacets[key]?.label || title, value: option.value, id: option.id }
  })

// The Store API response does not establish fulfillment-region availability.
// Inventory fields are retained as diagnostic data, but do not classify or
// exclude variants here.
export const variantAvailability = () => "unknown"

const matchesFacets = (variant, selections, exceptKey) => {
  const options = variantOptions(variant)
  return Object.entries(selections).every(([key, values]) =>
    key === exceptKey || !values?.length ||
    options.some((option) => option.key === key && values.includes(option.value))
  )
}

export const extractCategoryFacets = (products = [], selected = {}) => {
  const variants = products.flatMap((product) => product.variants || [])
  const allOptions = variants.flatMap(variantOptions)
  const keys = new Set(allOptions.map(({ key }) => key))

  return [...keys].sort().map((key) => {
    const values = new Set()
    for (const product of products) {
      for (const variant of product.variants || []) {
        if (!matchesFacets(variant, selected, key)) continue
        for (const option of variantOptions(variant)) {
          if (option.key === key) values.add(option.value)
        }
      }
    }
    for (const value of selected[key] || []) {
      if (allOptions.some((option) => option.key === key && option.value === value)) {
        values.add(value)
      }
    }
    const original = allOptions.find((option) => option.key === key)
    return {
      key,
      label: knownFacets[key]?.label || original?.label || key.slice("option:".length),
      values: [...values].sort(),
    }
  }).filter(({ values }) => values.length)
}

export const parseFacetQuery = (raw = [], facets = []) => {
  const validValues = new Map(facets.map(({ key, values }) => [key, new Set(values)]))
  const selected = {}
  for (const entry of raw) {
    const divider = entry.indexOf("=")
    if (divider < 1) continue
    const key = entry.slice(0, divider)
    const value = entry.slice(divider + 1)
    if (!validValues.get(key)?.has(value)) continue
    selected[key] = [...new Set([...(selected[key] || []), value])]
  }
  return selected
}

export const serializeFacetQuery = (selected = {}) =>
  Object.entries(selected).flatMap(([key, values]) =>
    values.map((value) => `${key}=${value}`)
  )

export const filterCategoryProducts = (products = [], selected = {}, optionValueIds = []) => {
  const legacyIds = new Set(optionValueIds.filter(Boolean))
  return products.filter((product) => (product.variants || []).some((variant) => {
    const options = variantOptions(variant)
    const matchesLegacyIds =
      !legacyIds.size || options.some((option) => legacyIds.has(option.id))
    return matchesLegacyIds && matchesFacets(variant, selected)
  }))
}

export const paginateProducts = (products, page, limit) => {
  const safeLimit = Math.max(1, Number(limit) || 1)
  const totalPages = Math.ceil(products.length / safeLimit)
  const safePage = Math.min(Math.max(1, Number(page) || 1), Math.max(1, totalPages))
  return {
    products: products.slice((safePage - 1) * safeLimit, safePage * safeLimit),
    count: products.length,
    page: safePage,
    totalPages,
  }
}

export const getStoreOffset = (pageParam, limit) => {
  const safePage = Math.max(pageParam, 1)
  return safePage === 1 ? 0 : (safePage - 1) * limit
}

export const collectCategoryPages = async (
  fetchPage,
  { pageSize = 100, maxPages = 100 } = {}
) => {
  let count
  const products = []
  try {
    for (let page = 0; page < maxPages; page++) {
      const result = await fetchPage(page * pageSize, pageSize)
      if (!Array.isArray(result?.products) || !Number.isInteger(result.count) || result.count < 0) {
        return { status: "error", reason: "invalid-page", products: [] }
      }
      if (count !== undefined && count !== result.count) {
        return { status: "error", reason: "count-changed", products: [] }
      }
      count = result.count
      products.push(...result.products)
      if (products.length > count) {
        return { status: "error", reason: "too-many-products", products: [] }
      }
      if (products.length === count) {
        return { status: "complete", products, count }
      }
      if (!result.products.length) {
        return { status: "error", reason: "short-page", products: [] }
      }
    }
  } catch {
    return { status: "error", reason: "request-failed", products: [] }
  }
  return { status: "incomplete", reason: "page-limit", products: [] }
}
