import test from "node:test"
import assert from "node:assert/strict"
import {
  getAvailableOptionValues,
  getVariantForOptionSelection,
} from "./variant-availability.mjs"

const variant = (id, color, size, inventory = 1, extra = {}) => ({
  id,
  manage_inventory: true,
  allow_backorder: false,
  inventory_quantity: inventory,
  options: [
    { option_id: "color", value: color },
    { option_id: "size", value: size },
  ],
  ...extra,
})

const product = {
  options: [
    { id: "color", title: "Color", values: [{ value: "Black" }, { value: "Blue" }, { value: "Red" }] },
    { id: "size", title: "Size", values: [{ value: "S" }, { value: "M" }] },
  ],
  variants: [
    variant("black-s", "Black", "S", 2),
    variant("black-m", "Black", "M", 0),
    variant("blue-m", "Blue", "M", 0, { allow_backorder: true }),
    variant("red-s", "Red", "S", 0),
  ],
}

test("offers every color backed by a purchasable real variant", () => {
  assert.deepEqual(getAvailableOptionValues(product, { size: "S" }).color, ["Black", "Blue"])
})

test("offers every size backed by a purchasable real variant", () => {
  assert.deepEqual(getAvailableOptionValues(product, { color: "Black" }).size, ["S", "M"])
})

test("excludes option values that only have unavailable variants", () => {
  assert.deepEqual(getAvailableOptionValues(product, {}).color, ["Black", "Blue"])
})

test("includes variants that allow backorders", () => {
  assert.deepEqual(getAvailableOptionValues(product, { size: "M" }).color, ["Black", "Blue"])
})

test("allows variants without inventory management", () => {
  const unmanaged = {
    ...product,
    variants: [variant("unmanaged", "Red", "M", 0, { manage_inventory: false })],
  }
  assert.deepEqual(
    getAvailableOptionValues(unmanaged, {}),
    { color: ["Red"], size: ["M"] }
  )
})

test("switching to a color resolves the remaining options to a real purchasable variant", () => {
  const selected = getVariantForOptionSelection(
    product,
    { color: "Black", size: "S" },
    "color",
    "Blue"
  )
  assert.equal(selected?.id, "blue-m")
})

test("switching to a size resolves the remaining options to a real purchasable variant", () => {
  const selected = getVariantForOptionSelection(
    product,
    { color: "Black", size: "S" },
    "size",
    "M"
  )
  assert.equal(selected?.id, "blue-m")
})

test("does not resolve a selection to an unavailable variant", () => {
  const selected = getVariantForOptionSelection(
    product,
    { color: "Black", size: "S" },
    "color",
    "Red"
  )
  assert.equal(selected, undefined)
})

test("preserves other selected options when a matching purchasable combination exists", () => {
  const withBlackM = {
    ...product,
    variants: [...product.variants, variant("black-m-backorder", "Black", "M", 0, { allow_backorder: true })],
  }
  const selected = getVariantForOptionSelection(
    withBlackM,
    { color: "Black", size: "S" },
    "size",
    "M"
  )
  assert.equal(selected?.id, "black-m-backorder")
})

test("fails closed when inventory policy fields are missing", () => {
  const unknownPolicy = {
    ...product,
    variants: [variant("unknown-policy", "Red", "M", 5, { manage_inventory: undefined, allow_backorder: undefined })],
  }
  assert.deepEqual(getAvailableOptionValues(unknownPolicy, {}), {
    color: [],
    size: [],
  })
})

test("keeps a color selectable when changing it can resolve to another valid size", () => {
  const available = getAvailableOptionValues(product, { size: "S" })
  assert.deepEqual(available.color, ["Black", "Blue"])

  const nextVariant = getVariantForOptionSelection(
    product,
    { color: "Black", size: "S" },
    "color",
    "Blue"
  )
  assert.equal(nextVariant?.id, "blue-m")
})

test("keeps a size selectable when changing it can resolve to another valid color", () => {
  const available = getAvailableOptionValues(product, { color: "Black" })
  assert.deepEqual(available.size, ["S", "M"])

  const nextVariant = getVariantForOptionSelection(
    product,
    { color: "Black", size: "S" },
    "size",
    "M"
  )
  assert.equal(nextVariant?.id, "blue-m")
})
