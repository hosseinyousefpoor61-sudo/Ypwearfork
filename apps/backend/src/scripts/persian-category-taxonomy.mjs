/**
 * Canonical Persian storefront taxonomy.
 *
 * Handles are stable, URL-safe identifiers. Existing category records are
 * never renamed, re-parented, deactivated, or deleted by the seed script.
 */
export const PERSIAN_CATEGORY_TAXONOMY = [
  {
    name: "زنانه",
    handle: "women",
    children: [
      {
        name: "لباس بالاتنه",
        handle: "women-tops",
        children: [
          { name: "تی‌شرت و تاپ", handle: "women-t-shirts-tops" },
          { name: "شومیز و بلوز", handle: "women-shirts-blouses" },
          { name: "هودی و سویشرت", handle: "women-hoodies-sweatshirts" },
          { name: "پلیور و بافت", handle: "women-knitwear" },
        ],
      },
      {
        name: "لباس پایین‌تنه",
        handle: "women-bottoms",
        children: [
          { name: "شلوار", handle: "women-trousers" },
          { name: "شلوار جین", handle: "women-jeans" },
          { name: "دامن", handle: "women-skirts" },
          { name: "شلوارک", handle: "women-shorts" },
        ],
      },
      {
        name: "لباس یک‌تکه",
        handle: "women-one-piece",
        children: [
          { name: "پیراهن و تونیک", handle: "women-dresses-tunics" },
          { name: "سرهمی", handle: "women-jumpsuits" },
        ],
      },
      {
        name: "لباس بیرونی",
        handle: "women-outerwear",
        children: [
          { name: "مانتو و رویه", handle: "women-manteau-outerwear" },
          { name: "کت و پالتو", handle: "women-coats" },
          { name: "کاپشن و بارانی", handle: "women-jackets-raincoats" },
        ],
      },
      {
        name: "لباس راحتی و ورزشی",
        handle: "women-loungewear-sportswear",
        children: [
          { name: "لباس راحتی", handle: "women-loungewear" },
          { name: "لگ و لباس ورزشی", handle: "women-leggings-sportswear" },
        ],
      },
      {
        name: "لباس زیر و خواب",
        handle: "women-underwear-sleepwear",
        children: [
          { name: "لباس زیر", handle: "women-underwear" },
          { name: "لباس خواب", handle: "women-sleepwear" },
        ],
      },
    ],
  },
  {
    name: "مردانه",
    handle: "men",
    children: [
      {
        name: "لباس بالاتنه",
        handle: "men-tops",
        children: [
          { name: "تی‌شرت", handle: "men-t-shirts" },
          { name: "پولوشرت", handle: "men-polo-shirts" },
          { name: "پیراهن", handle: "men-shirts" },
          { name: "هودی و سویشرت", handle: "men-hoodies-sweatshirts" },
          { name: "پلیور و بافت", handle: "men-knitwear" },
        ],
      },
      {
        name: "لباس پایین‌تنه",
        handle: "men-bottoms",
        children: [
          { name: "شلوار", handle: "men-trousers" },
          { name: "شلوار جین", handle: "men-jeans" },
          { name: "شلوارک", handle: "men-shorts" },
        ],
      },
      {
        name: "لباس بیرونی",
        handle: "men-outerwear",
        children: [
          { name: "کت", handle: "men-blazers" },
          { name: "کاپشن و پالتو", handle: "men-jackets-coats" },
        ],
      },
      {
        name: "لباس راحتی و ورزشی",
        handle: "men-loungewear-sportswear",
        children: [
          { name: "لباس راحتی", handle: "men-loungewear" },
          { name: "لباس ورزشی", handle: "men-sportswear" },
        ],
      },
      {
        name: "لباس زیر",
        handle: "men-underwear",
      },
    ],
  },
  {
    name: "بچگانه",
    handle: "kids",
    children: [
      {
        name: "نوزاد",
        handle: "baby",
        children: [
          { name: "لباس نوزادی", handle: "baby-clothing" },
          { name: "ست نوزادی", handle: "baby-sets" },
        ],
      },
      {
        name: "دخترانه",
        handle: "girls",
        children: [
          { name: "بالاتنه دخترانه", handle: "girls-tops" },
          { name: "پایین‌تنه دخترانه", handle: "girls-bottoms" },
          { name: "پیراهن دخترانه", handle: "girls-dresses" },
        ],
      },
      {
        name: "پسرانه",
        handle: "boys",
        children: [
          { name: "بالاتنه پسرانه", handle: "boys-tops" },
          { name: "پایین‌تنه پسرانه", handle: "boys-bottoms" },
        ],
      },
    ],
  },
  {
    name: "اکسسوری",
    handle: "accessories",
    children: [
      { name: "کیف", handle: "bags" },
      { name: "کفش", handle: "shoes" },
      { name: "کلاه", handle: "hats" },
      { name: "کمربند", handle: "belts" },
      { name: "جوراب", handle: "socks" },
      { name: "شال و دستکش", handle: "scarves-gloves" },
      { name: "عینک", handle: "eyewear" },
      { name: "زیورآلات", handle: "jewelry" },
    ],
  },
];

/**
 * Convert the nested navigation definition into parent-first Medusa records.
 * The helper is deliberately pure so taxonomy integrity can be tested without
 * a running Medusa database.
 */
export function flattenCategoryTree(tree) {
  const result = [];

  const visit = (nodes, parentHandle = null, depth = 1) => {
    for (const node of nodes) {
      result.push({
        name: node.name,
        handle: node.handle,
        parentHandle,
        depth,
      });

      if (node.children?.length) {
        visit(node.children, node.handle, depth + 1);
      }
    }
  };

  visit(tree);
  return result;
}
