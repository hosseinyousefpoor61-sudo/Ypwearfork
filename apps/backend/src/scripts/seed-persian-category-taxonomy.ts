/**
 * Add the canonical Persian category hierarchy to an existing Medusa store.
 *
 * Run from apps/backend:
 *   pnpm exec medusa exec ./src/scripts/seed-persian-category-taxonomy.ts
 *
 * Safe to re-run: existing handles are preserved. This script never renames,
 * re-parents, deactivates, deletes, or changes product assignments.
 */
import type { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { createProductCategoriesWorkflow } from "@medusajs/medusa/core-flows";
import {
  flattenCategoryTree,
  PERSIAN_CATEGORY_TAXONOMY,
} from "./persian-category-taxonomy.mjs";

type ExistingCategory = {
  id: string;
  name: string;
  handle: string;
  parent_category_id?: string | null;
};

export default async function seedPersianCategoryTaxonomy({
  container,
}: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const desired = flattenCategoryTree(PERSIAN_CATEGORY_TAXONOMY);

  const { data } = await query.graph({
    entity: "product_category",
    fields: ["id", "name", "handle", "parent_category_id"],
  });

  const byHandle = new Map<string, ExistingCategory>(
    (data as ExistingCategory[]).map((category) => [category.handle, category])
  );

  let created = 0;
  let unchanged = 0;
  let conflicts = 0;
  const blockedHandles = new Set<string>();

  for (const category of desired) {
    if (category.parentHandle && blockedHandles.has(category.parentHandle)) {
      conflicts += 1;
      blockedHandles.add(category.handle);
      logger.warn(
        `Skipped "${category.name}" because its parent "${category.parentHandle}" has a hierarchy conflict.`
      );
      continue;
    }

    const parent = category.parentHandle
      ? byHandle.get(category.parentHandle)
      : undefined;

    if (category.parentHandle && !parent) {
      throw new Error(
        `Cannot create "${category.name}": parent "${category.parentHandle}" is missing.`
      );
    }

    const existing = byHandle.get(category.handle);
    if (existing) {
      const expectedParentId = parent?.id ?? null;
      const actualParentId = existing.parent_category_id ?? null;

      if (existing.name !== category.name || actualParentId !== expectedParentId) {
        conflicts += 1;
        blockedHandles.add(category.handle);
        logger.warn(
          `Preserved existing category "${existing.name}" (${existing.handle}); its name or parent differs from the proposed taxonomy.`
        );
      } else {
        unchanged += 1;
      }
      continue;
    }

    const { result } = await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: [
          {
            name: category.name,
            handle: category.handle,
            is_active: true,
            ...(parent ? { parent_category_id: parent.id } : {}),
          },
        ],
      },
    });

    const createdCategory = result[0] as ExistingCategory | undefined;
    if (!createdCategory?.id) {
      throw new Error(`Medusa did not return the created category "${category.handle}".`);
    }

    byHandle.set(category.handle, createdCategory);
    created += 1;
    logger.info(
      `Created Persian category "${category.name}" (${category.handle}) at depth ${category.depth}.`
    );
  }

  logger.info(
    `Persian taxonomy complete: ${created} created, ${unchanged} already correct, ${conflicts} preserved parent conflicts, ${desired.length} total.`
  );
}
