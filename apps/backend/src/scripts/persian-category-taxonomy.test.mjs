import test from "node:test";
import assert from "node:assert/strict";
import {
  flattenCategoryTree,
  PERSIAN_CATEGORY_TAXONOMY,
} from "./persian-category-taxonomy.mjs";

test("Persian category taxonomy has unique, stable handles", () => {
  const categories = flattenCategoryTree(PERSIAN_CATEGORY_TAXONOMY);
  const handles = categories.map((category) => category.handle);

  assert.ok(categories.length >= 50, "taxonomy should cover core apparel and accessories");
  assert.equal(new Set(handles).size, handles.length);
  assert.ok(handles.every((handle) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(handle)));
});

test("every nested category points to an earlier parent", () => {
  const categories = flattenCategoryTree(PERSIAN_CATEGORY_TAXONOMY);
  const seen = new Set();

  for (const category of categories) {
    if (category.parentHandle) {
      assert.ok(seen.has(category.parentHandle), `missing parent for ${category.handle}`);
    } else {
      assert.equal(category.depth, 1);
    }
    seen.add(category.handle);
  }
});

test("all visible category names are Persian", () => {
  const categories = flattenCategoryTree(PERSIAN_CATEGORY_TAXONOMY);
  assert.ok(categories.every(({ name }) => /[\u0600-\u06FF]/.test(name)));
});
