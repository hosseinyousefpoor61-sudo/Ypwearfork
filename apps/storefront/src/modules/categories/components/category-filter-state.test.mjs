import test from "node:test"
import assert from "node:assert/strict"
import { toggleFacetValue, clearFacetValues } from "./category-filter-state.mjs"

test("selection toggling supports adding and removing values by facet", () => {
  const original = { color: ["Blue"], size: ["M"] }
  assert.deepEqual(toggleFacetValue(original, "color", "Red"), {
    color: ["Blue", "Red"], size: ["M"],
  })
  assert.deepEqual(toggleFacetValue(original, "color", "Blue"), {
    color: [], size: ["M"],
  })
  assert.deepEqual(original, { color: ["Blue"], size: ["M"] })
})

test("clearing filters returns an empty selection only", () => {
  assert.deepEqual(clearFacetValues({ color: ["Blue"], size: ["M"] }), {})
})
