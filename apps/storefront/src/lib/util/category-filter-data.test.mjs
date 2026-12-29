import test from "node:test"
import assert from "node:assert/strict"
import {
  collectCategoryPages,
  extractCategoryFacets,
  filterCategoryProducts,
  getStoreOffset,
  paginateProducts,
  parseFacetQuery,
  serializeFacetQuery,
  variantAvailability,
} from "./category-filter-data.mjs"

const products = [
  {
    id: "tee",
    variants: [
      { id: "blue-m", options: [
        { id: "blue-id", value: "Blue", option: { title: "Color" } },
        { id: "m-id", value: "M", option: { title: "Size" } },
      ], manage_inventory: true, inventory_quantity: 0, allow_backorder: false },
      { id: "red-l", options: [
        { id: "red-id", value: "Red", option: { title: "Colour" } },
        { id: "l-id", value: "L", option: { title: "Size" } },
      ] },
    ],
  },
  {
    id: "shirt",
    variants: [{ id: "blue-l", options: [
      { id: "blue-id", value: "Blue", option: { title: "Color" } },
      { id: "l-id", value: "L", option: { title: "Size" } },
    ] }],
  },
]

test("unknown inventory never removes real variants or claims purchasability", () => {
  assert.equal(variantAvailability(products[0].variants[0]), "unknown")
  assert.equal(variantAvailability(products[0].variants[1]), "unknown")
  assert.deepEqual(
    filterCategoryProducts(products, { color: ["Blue"] }).map(({ id }) => id),
    ["tee", "shirt"]
  )
})

test("facets are derived from real variant option combinations and aliases", () => {
  const facets = extractCategoryFacets(products)
  assert.deepEqual(
    facets.map(({ key, values }) => [key, values]),
    [["color", ["Blue", "Red"]], ["size", ["L", "M"]]]
  )
  assert.deepEqual(
    extractCategoryFacets(products, { color: ["Blue"] })
      .find(({ key }) => key === "size").values,
    ["L", "M"]
  )
  assert.deepEqual(
    filterCategoryProducts(products, { color: ["Red"], size: ["M"] }),
    []
  )
})

test("legacy optionValueIds use OR semantics across matching variants", () => {
  assert.deepEqual(
    filterCategoryProducts(products, {}, ["red-id", "m-id"]).map(({ id }) => id),
    ["tee"]
  )
})

test("legacy optionValueIds OR within one variant and AND with facets on that variant", () => {
  assert.deepEqual(
    filterCategoryProducts(products, { color: ["Red"], size: ["L"] }, ["red-id", "l-id"]).map(({ id }) => id),
    ["tee"]
  )
  assert.deepEqual(
    filterCategoryProducts(products, { color: ["Blue"], size: ["M"] }, ["red-id"]).map(({ id }) => id),
    []
  )
})

test("legacy id on a different variant cannot combine with a facet match", () => {
  assert.deepEqual(
    filterCategoryProducts(products, { color: ["Red"], size: ["L"] }, ["m-id"]),
    []
  )
})

test("legacy option ids combine with fashion facets before pagination", () => {
  const filtered = filterCategoryProducts(
    products,
    { color: ["Blue"], size: ["L"] },
    ["blue-id", "l-id"]
  )
  assert.deepEqual(filtered.map(({ id }) => id), ["shirt"])
  assert.deepEqual(paginateProducts(filtered, 1, 1), {
    products: [products[1]], count: 1, page: 1, totalPages: 1,
  })
})

test("stale facet query values are ignored against real category facets", () => {
  const facets = [
    { key: "color", values: ["Blue"] },
  ]
  assert.deepEqual(
    parseFacetQuery(["color=Blue", "color=Fake", "bad-entry"], facets),
    { color: ["Blue"] }
  )
})

test("facet URLs round-trip Persian and reserved characters through URLSearchParams", () => {
  const selections = { color: ["آبی & سفید + 50% = ویژه"] }
  const params = new URLSearchParams()
  for (const entry of serializeFacetQuery(selections)) params.append("facet", entry)
  assert.deepEqual(
    parseFacetQuery(params.getAll("facet"), [
      { key: "color", values: selections.color },
    ]),
    selections
  )
})

test("Store API page number maps exactly to its offset", () => {
  assert.equal(getStoreOffset(1, 100), 0)
  assert.equal(getStoreOffset(2, 100), 100)
  assert.equal(getStoreOffset(0, 100), 0)
})

test("page guard returns no partial products", async () => {
  const result = await collectCategoryPages(async (offset) => ({
    products: [{ id: `p${offset}` }], count: 3,
  }), { pageSize: 1, maxPages: 2 })
  assert.equal(result.status, "incomplete")
  assert.deepEqual(result.products, [])
})
