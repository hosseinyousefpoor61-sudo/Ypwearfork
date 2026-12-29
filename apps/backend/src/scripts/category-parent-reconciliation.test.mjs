import test from "node:test"
import assert from "node:assert/strict"

import { getParentCategoryUpdate } from "./category-parent-reconciliation.mjs"

test("does not update a category already attached to the desired parent", () => {
  assert.equal(getParentCategoryUpdate("pcat_women", "pcat_women"), null)
})

test("repairs an existing category attached to the wrong parent", () => {
  assert.deepEqual(
    getParentCategoryUpdate("pcat_men", "pcat_women"),
    { parent_category_id: "pcat_women" }
  )
})

test("detaches a root category that currently has a parent", () => {
  assert.deepEqual(
    getParentCategoryUpdate("pcat_legacy", undefined),
    { parent_category_id: null }
  )
})

test("does not update an already root-level category", () => {
  assert.equal(getParentCategoryUpdate(null, undefined), null)
})
