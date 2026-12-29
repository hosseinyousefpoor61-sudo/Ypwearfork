import assert from "node:assert/strict"
import test from "node:test"

import { toBrandFacet } from "./brand.mjs"

test("indexes a trimmed explicit product brand", () => {
  assert.deepEqual(toBrandFacet({ brand: "  YP Studio  " }), ["YP Studio"])
})

test("does not treat generic tags as brands", () => {
  assert.deepEqual(toBrandFacet({ tags: ["new", "sale"] }), [])
})

test("ignores missing, blank, and non-string brand metadata", () => {
  assert.deepEqual(toBrandFacet(undefined), [])
  assert.deepEqual(toBrandFacet({ brand: "  " }), [])
  assert.deepEqual(toBrandFacet({ brand: { name: "YP Studio" } }), [])
})
