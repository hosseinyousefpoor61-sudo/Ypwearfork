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

test("filters sizes against the selected color and purchasable variants", () => {
  assert.deepEqual(
    getAvailableOptionValues(product, { color: "Black" }),
    { color: ["Black"], size: ["S"] }
  )
})

test("filters colors against the selected size, including allowed backorders", () => {
  assert.deepEqual(
    getAvailableOptionValues(product, { size: "M" }),
    { color: ["Blue"], size: ["M"] }
  )
})

test("does not invent combinations absent from the variant list", () => {
  const available = getAvailableOptionValues(product, { color: "Blue", size: "S" })
  assert.deepEqual(available, { color: [], size: [] })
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
