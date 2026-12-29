import test from "node:test"
import assert from "node:assert/strict"
import { getProductColorMedia, getImagesForSelectedColor } from "./product-color-media.mjs"

const image = (id, url = `https://cdn.example/${id}.jpg`) => ({ id, url })
const variant = (id, color, size, images, inventory = 5) => ({
  id,
  manage_inventory: true,
  allow_backorder: false,
  inventory_quantity: inventory,
  options: [
    { option_id: "color", value: color },
    { option_id: "size", value: size },
  ],
  images,
})
const product = {
  options: [
    { id: "color", title: "Color", values: [{ value: "Black" }, { value: "Blue" }] },
    { id: "size", title: "Size", values: [{ value: "S" }, { value: "M" }] },
  ],
  images: [image("black-front"), image("black-back"), image("blue-front")],
  variants: [
    variant("black-s", "Black", "S", [image("black-front")]),
    variant("black-m", "Black", "M", [image("black-back")]),
    variant("blue-s", "Blue", "S", [image("blue-front")], 0),
  ],
}

test("shows image-backed swatches only for purchasable colors", () => {
  assert.deepEqual(getProductColorMedia(product), [
    { optionId: "color", value: "Black", imageUrl: "https://cdn.example/black-front.jpg", variantId: "black-s" },
  ])
})

test("builds a color gallery from every size variant of the selected color", () => {
  assert.deepEqual(
    getImagesForSelectedColor(product, "black-s").map((item) => item.id),
    ["black-front", "black-back"]
  )
})

test("keeps variant-specific gallery when no color option exists", () => {
  const noColor = {
    ...product,
    options: [{ id: "size", title: "Size", values: [{ value: "S" }] }],
  }
  assert.deepEqual(
    getImagesForSelectedColor(noColor, "black-s").map((item) => item.id),
    ["black-front"]
  )
})

test("does not show color swatches when inventory policy is missing", () => {
  const unknownPolicy = {
    ...product,
    options: [
      {
        id: "color",
        title: "Color",
        values: [{ value: "Black" }, { value: "Blue" }, { value: "Red" }],
      },
      ...product.options.slice(1),
    ],
    variants: [
      ...product.variants,
      {
        id: "red-unknown",
        inventory_quantity: 5,
        options: [
          { option_id: "color", value: "Red" },
          { option_id: "size", value: "S" },
        ],
        images: [image("red-front")],
      },
    ],
  }

  assert.equal(
    getProductColorMedia(unknownPolicy).some((item) => item.value === "Red"),
    false
  )
})
