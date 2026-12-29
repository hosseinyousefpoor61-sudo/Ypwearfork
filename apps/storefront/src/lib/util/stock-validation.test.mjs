import test from "node:test"
import assert from "node:assert/strict"
import { canFulfillVariantQuantity } from "./stock-validation.mjs"

test("rejects zero, negative, fractional, and unsafe quantities", () => {
  const variant = { manage_inventory: false }
  for (const quantity of [0, -1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(canFulfillVariantQuantity(variant, quantity), false)
  }
})

test("allows variants without inventory management", () => {
  assert.equal(
    canFulfillVariantQuantity({ manage_inventory: false, inventory_quantity: 0 }, 3),
    true
  )
})

test("allows backorders even when tracked stock is empty", () => {
  assert.equal(
    canFulfillVariantQuantity(
      { manage_inventory: true, allow_backorder: true, inventory_quantity: 0 },
      2
    ),
    true
  )
})

test("rejects tracked stock below the requested quantity", () => {
  assert.equal(
    canFulfillVariantQuantity(
      { manage_inventory: true, allow_backorder: false, inventory_quantity: 1 },
      2
    ),
    false
  )
})

test("allows tracked stock equal to the requested quantity", () => {
  assert.equal(
    canFulfillVariantQuantity(
      { manage_inventory: true, allow_backorder: false, inventory_quantity: 2 },
      2
    ),
    true
  )
})

test("fails closed when inventory policy fields are missing", () => {
  assert.equal(canFulfillVariantQuantity({ inventory_quantity: 9 }, 1), false)
})
