export type PersianCategoryNode = {
  name: string;
  handle: string;
  children?: PersianCategoryNode[];
};

export type FlatPersianCategory = {
  name: string;
  handle: string;
  parentHandle: string | null;
  depth: number;
};

export const PERSIAN_CATEGORY_TAXONOMY: PersianCategoryNode[];

export function flattenCategoryTree(
  tree: PersianCategoryNode[]
): FlatPersianCategory[];
