import test from "node:test"
import assert from "node:assert/strict"
import { isAddToCartDisabled } from "./cart-action-state.mjs"

const availableState = {
  isAvailable: true,
  hasVariant: true,
  isValidVariant: true,
  isDisabled: false,
  isAdding: false,
}

test("enables add to cart for a valid available variant", () => {
  assert.equal(isAddToCartDisabled(availableState), false)
})

for (const [condition, override] of [
  ["unavailable stock", { isAvailable: false }],
  ["missing variant", { hasVariant: false }],
  ["invalid option combination", { isValidVariant: false }],
  ["externally disabled product", { isDisabled: true }],
  ["request already in progress", { isAdding: true }],
]) {
  test(`disables add to cart for ${condition}`, () => {
    assert.equal(
      isAddToCartDisabled({ ...availableState, ...override }),
      true
    )
  })
}
