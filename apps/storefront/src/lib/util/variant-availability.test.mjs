import test from "node:test"
import assert from "node:assert/strict"
import { getAvailableOptionValues } from "./variant-availability.mjs"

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

test("selected color limits sizes to purchasable matching variants", () => {
  assert.deepEqual(getAvailableOptionValues(product, { color: "Black" }).size, ["S"])
})

test("selected size limits colors and includes allowed backorders", () => {
  assert.deepEqual(getAvailableOptionValues(product, { size: "M" }).color, ["Blue"])
})

test("does not offer a size unavailable for the selected color", () => {
  assert.deepEqual(getAvailableOptionValues(product, { color: "Blue" }).size, ["M"])
})

test("does not offer a color unavailable for the selected size", () => {
  assert.deepEqual(getAvailableOptionValues(product, { size: "S" }).color, ["Black"])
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
