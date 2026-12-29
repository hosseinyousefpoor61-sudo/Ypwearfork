import assert from "node:assert/strict";
import test from "node:test";
import { toOptionValues, toVariantCombinations } from "./option-values.cjs";

const variant = (id, size, color, extra = {}) => ({
  id,
  manage_inventory: true,
  allow_backorder: false,
  options: [
    { option: { title: "Size" }, value: size },
    { option: { title: "Color" }, value: color },
  ],
  ...extra,
});

test("facets include only option values on variants with positive stock", () => {
  assert.deepEqual(
    toOptionValues(
      [variant("v1", "M", "Black"), variant("v2", "L", "White")],
      { v1: 3, v2: 0 }
    ),
    ["Size:M", "Color:Black"]
  );
});

test("unmanaged and backorder-enabled variants remain purchasable", () => {
  assert.deepEqual(
    toOptionValues([
      variant("unmanaged", "S", "Green", { manage_inventory: false }),
      variant("backorder", "XL", "Navy", { allow_backorder: true }),
      variant("empty", "XXL", "Red"),
    ]),
    ["Size:S", "Color:Green", "Size:XL", "Color:Navy"]
  );
});

test("global option values with no actual variant are not indexed", () => {
  const values = toOptionValues([variant("v1", "M", "Black")], { v1: 1 });
  assert.equal(values.includes("Size:XS"), false);
  assert.equal(values.includes("Color:White"), false);
});

test("duplicate option values are indexed once", () => {
  assert.deepEqual(
    toOptionValues(
      [variant("v1", "M", "Black"), variant("v2", "M", "Black")],
      { v1: 1, v2: 2 }
    ),
    ["Size:M", "Color:Black"]
  );
});

test("unknown managed stock is fail-closed", () => {
  assert.deepEqual(toOptionValues([variant("unknown", "L", "Gray")]), []);
});

test("variant combinations preserve real color-size pairs and exclude unavailable variants", () => {
  assert.deepEqual(
    toVariantCombinations(
      [
        variant("black-m", "M", "Black"),
        variant("white-l", "L", "White"),
        variant("black-l-unavailable", "L", "Black"),
      ],
      { "black-m": 2, "white-l": 1, "black-l-unavailable": 0 }
    ),
    ['[["Color","Black"],["Size","M"]]', '[["Color","White"],["Size","L"]]']
  );
});

test("variant tuples are canonical and retain unmanaged or backorder variants", () => {
  const values = toVariantCombinations(
    [
      variant("unmanaged", "S", "Green", { manage_inventory: false }),
      variant("backorder", "XL", "Navy", { allow_backorder: true }),
      variant("unavailable", "XS", "Red"),
    ]
  );
  assert.deepEqual(values, [
    '[["Color","Green"],["Size","S"]]',
    '[["Color","Navy"],["Size","XL"]]',
  ]);
});

test("variant tuple encoding safely preserves merchant option text", () => {
  assert.deepEqual(
    toVariantCombinations(
      [{
        id: "special",
        manage_inventory: false,
        options: [
          { option: { title: "Color" }, value: "Black|White: Limited" },
          { option: { title: "Size" }, value: "M/L" },
        ],
      }]
    ),
    ['[["Color","Black|White: Limited"],["Size","M/L"]]']
  );
});
