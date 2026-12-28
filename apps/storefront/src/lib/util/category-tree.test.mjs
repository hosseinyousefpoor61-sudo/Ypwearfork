import test from "node:test"
import assert from "node:assert/strict"

import { buildCategoryTree } from "./category-tree.mjs"

test("builds a three-level category tree from flat Medusa records", () => {
  const categories = [
    { id: "tops", handle: "tops", name: "لباس", parent_category_id: "women" },
    { id: "women", handle: "women", name: "زنانه" },
    { id: "shirts", handle: "shirts", name: "شومیز", parent_category_id: "tops" },
  ]

  const tree = buildCategoryTree(categories)

  assert.deepEqual(
    tree.map((category) => category.handle),
    ["women"]
  )
  assert.equal(tree[0].category_children[0].handle, "tops")
  assert.equal(tree[0].category_children[0].category_children[0].handle, "shirts")
})

test("uses a populated parent relation when parent_category_id is absent", () => {
  const categories = [
    { id: "women", handle: "women", name: "زنانه" },
    {
      id: "shoes",
      handle: "shoes",
      name: "کفش",
      parent_category: { id: "women" },
    },
  ]

  const tree = buildCategoryTree(categories)

  assert.deepEqual(tree[0].category_children.map((category) => category.id), [
    "shoes",
  ])
})

test("does not promote categories with missing parents to top-level navigation", () => {
  const categories = [
    { id: "women", handle: "women", name: "زنانه" },
    {
      id: "orphan",
      handle: "orphan",
      name: "بدون والد",
      parent_category_id: "missing-parent",
    },
  ]

  const tree = buildCategoryTree(categories)

  assert.deepEqual(tree.map((category) => category.id), ["women"])
})

test("does not mutate the source category records", () => {
  const categories = [{ id: "women", handle: "women", name: "زنانه" }]
  const original = structuredClone(categories)

  buildCategoryTree(categories)

  assert.deepEqual(categories, original)
})
