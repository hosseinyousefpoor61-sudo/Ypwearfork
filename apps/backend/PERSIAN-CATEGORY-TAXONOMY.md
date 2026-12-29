# Persian category taxonomy

The storefront uses Medusa product categories as its source of truth. The
canonical hierarchy lives in `src/scripts/persian-category-taxonomy.mjs`.

## Apply to an existing store

From `apps/backend`, run:

```bash
pnpm exec medusa exec ./src/scripts/seed-persian-category-taxonomy.ts
```

The operation is idempotent by stable category handle. It creates missing
categories from parent to child and leaves existing categories and product
assignments untouched. If an existing handle is already attached to a
different parent, the script reports a warning and preserves that record for
manual review; it does not silently re-parent it.

This seed creates taxonomy records only. It does not invent products, assign
products to categories, translate existing product data, or remove the
starter categories (Shirts, Sweatshirts, Pants, Merch). Product assignment and
legacy-category migration are separate reviewed tasks.

The hierarchy is intentionally Persian-first. Stable ASCII handles are used
for URL compatibility and are not displayed to shoppers.
