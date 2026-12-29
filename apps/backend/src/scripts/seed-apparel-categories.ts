/**
 * Creates the Ypwear apparel category tree in Medusa.
 *
 * Run from apps/backend:
 *   npx medusa exec ./src/scripts/seed-apparel-categories.ts
 *
 * Idempotent: existing category handles are reused, and parent relationships are reconciled.
 * This provisions taxonomy only; it does not create products or assign products
 * to categories. Product assignment remains a merchandising/catalog operation.
 */
import {
  createProductCategoriesWorkflow,
  updateProductCategoriesWorkflow,
} from "@medusajs/medusa/core-flows"
import { getParentCategoryUpdate } from "./category-parent-reconciliation.mjs"
import {
  ContainerRegistrationKeys,
} from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"

type CategoryNode = {
  name: string
  handle: string
  description: string
  children?: CategoryNode[]
}

const CATEGORY_TREE: CategoryNode[] = [
  {
    name: "زنانه",
    handle: "women",
    description: "مجموعه کامل پوشاک، کفش و اکسسوری زنانه",
    children: [
      { name: "لباس زنانه", handle: "women-clothing", description: "انواع پوشاک زنانه",
        children: [
          { name: "مانتو و رویه", handle: "women-manteau", description: "مانتو، پانچو و رویه" },
          { name: "شومیز و بلوز", handle: "women-shirts-blouses", description: "شومیز، بلوز و تاپ" },
          { name: "تی‌شرت و پولوشرت", handle: "women-tshirts", description: "تی‌شرت و پولوشرت زنانه" },
          { name: "شلوار و لگ", handle: "women-trousers-leggings", description: "شلوار، جین و لگ" },
          { name: "دامن و شلوارک", handle: "women-skirts-shorts", description: "دامن و شلوارک زنانه" },
          { name: "پیراهن و سرهمی", handle: "women-dresses-jumpsuits", description: "پیراهن، سارافون و سرهمی" },
          { name: "کت، ژاکت و جلیقه", handle: "women-jackets-cardigans", description: "کت، ژاکت، جلیقه و بافت" },
          { name: "پالتو و کاپشن", handle: "women-coats", description: "پالتو، بارانی و کاپشن" },
          { name: "لباس مجلسی", handle: "women-eveningwear", description: "لباس مهمانی و مجلسی" },
        ],
      },
      { name: "کفش زنانه", handle: "women-shoes", description: "انواع کفش زنانه",
        children: [
          { name: "کفش روزمره", handle: "women-casual-shoes", description: "کفش روزمره و کالج" },
          { name: "کتانی و ورزشی", handle: "women-sneakers", description: "کتانی و کفش ورزشی" },
          { name: "صندل و دمپایی", handle: "women-sandals", description: "صندل و دمپایی زنانه" },
          { name: "کفش رسمی و پاشنه‌دار", handle: "women-formal-heels", description: "کفش رسمی و پاشنه‌دار" },
          { name: "بوت و نیم‌بوت", handle: "women-boots", description: "بوت و نیم‌بوت زنانه" },
        ],
      },
      { name: "کیف زنانه", handle: "women-bags", description: "کیف دستی، دوشی، کوله و کیف پول" },
      { name: "اکسسوری زنانه", handle: "women-accessories", description: "شال، روسری، کمربند، زیورآلات و اکسسوری" },
      { name: "لباس زیر و راحتی زنانه", handle: "women-lingerie-loungewear", description: "لباس زیر، لباس خواب و راحتی" },
      { name: "ورزشی زنانه", handle: "women-sportswear", description: "لگ، نیم‌تنه و ست ورزشی" },
    ],
  },
  {
    name: "مردانه",
    handle: "men",
    description: "مجموعه کامل پوشاک، کفش و اکسسوری مردانه",
    children: [
      { name: "لباس مردانه", handle: "men-clothing", description: "انواع پوشاک مردانه",
        children: [
          { name: "تی‌شرت و پولوشرت", handle: "men-tshirts", description: "تی‌شرت و پولوشرت مردانه" },
          { name: "پیراهن", handle: "men-shirts", description: "پیراهن رسمی و روزمره" },
          { name: "شلوار و جین", handle: "men-trousers-jeans", description: "شلوار پارچه‌ای، کتان و جین" },
          { name: "شلوارک", handle: "men-shorts", description: "شلوارک مردانه" },
          { name: "هودی و سویشرت", handle: "men-hoodies-sweatshirts", description: "هودی و سویشرت مردانه" },
          { name: "بافت و ژاکت", handle: "men-knitwear", description: "پلیور، ژاکت و لباس بافت" },
          { name: "کت و بلیزر", handle: "men-blazers", description: "کت، بلیزر و جلیقه" },
          { name: "کاپشن و پالتو", handle: "men-coats-jackets", description: "کاپشن، پالتو و بارانی" },
          { name: "لباس رسمی و ست", handle: "men-formalwear", description: "کت‌وشلوار و پوشاک رسمی" },
        ],
      },
      { name: "کفش مردانه", handle: "men-shoes", description: "انواع کفش مردانه",
        children: [
          { name: "کتانی و ورزشی", handle: "men-sneakers", description: "کتانی و کفش ورزشی" },
          { name: "کفش روزمره", handle: "men-casual-shoes", description: "کفش روزمره و کالج" },
          { name: "کفش رسمی", handle: "men-formal-shoes", description: "کفش رسمی و چرمی" },
          { name: "صندل و دمپایی", handle: "men-sandals", description: "صندل و دمپایی مردانه" },
          { name: "بوت و نیم‌بوت", handle: "men-boots", description: "بوت و نیم‌بوت مردانه" },
        ],
      },
      { name: "کیف و کوله مردانه", handle: "men-bags-backpacks", description: "کیف اداری، دوشی و کوله‌پشتی" },
      { name: "اکسسوری مردانه", handle: "men-accessories", description: "کمربند، کیف پول، ساعت و اکسسوری" },
      { name: "لباس زیر و راحتی مردانه", handle: "men-underwear-loungewear", description: "لباس زیر، لباس خواب و راحتی" },
      { name: "ورزشی مردانه", handle: "men-sportswear", description: "پوشاک و ست ورزشی مردانه" },
    ],
  },
  {
    name: "بچگانه",
    handle: "kids",
    description: "پوشاک، کفش و اکسسوری نوزادان و کودکان",
    children: [
      { name: "دخترانه", handle: "girls", description: "پوشاک و کفش دخترانه",
        children: [
          { name: "لباس دخترانه", handle: "girls-clothing", description: "پیراهن، تی‌شرت، شلوار و لباس روزمره" },
          { name: "کفش دخترانه", handle: "girls-shoes", description: "کتانی، صندل و کفش رسمی" },
          { name: "کیف و اکسسوری دخترانه", handle: "girls-accessories", description: "کیف، تل، کلاه و اکسسوری" },
        ],
      },
      { name: "پسرانه", handle: "boys", description: "پوشاک و کفش پسرانه",
        children: [
          { name: "لباس پسرانه", handle: "boys-clothing", description: "تی‌شرت، پیراهن، شلوار و لباس روزمره" },
          { name: "کفش پسرانه", handle: "boys-shoes", description: "کتانی، صندل و کفش رسمی" },
          { name: "کیف و اکسسوری پسرانه", handle: "boys-accessories", description: "کوله، کلاه و اکسسوری" },
        ],
      },
      { name: "نوزاد", handle: "baby", description: "پوشاک و لوازم پوشیدنی نوزاد",
        children: [
          { name: "لباس نوزادی", handle: "baby-clothing", description: "سرهمی، بادی و ست نوزادی" },
          { name: "کفش و جوراب نوزادی", handle: "baby-shoes-socks", description: "پاپوش و جوراب نوزادی" },
          { name: "اکسسوری نوزاد", handle: "baby-accessories", description: "کلاه، پیش‌بند و اکسسوری نوزاد" },
        ],
      },
      { name: "لباس مدرسه", handle: "kids-schoolwear", description: "لباس فرم و مدرسه" },
      { name: "لباس ورزشی کودک", handle: "kids-sportswear", description: "پوشاک ورزشی کودک و نوجوان" },
    ],
  },
  {
    name: "ورزشی",
    handle: "sportswear",
    description: "پوشاک و کفش ورزشی برای همه گروه‌ها",
    children: [
      { name: "لباس ورزشی", handle: "sports-clothing", description: "تیشرت، لگ، شلوار و ست ورزشی" },
      { name: "کفش ورزشی", handle: "sports-shoes", description: "کفش تمرین و دویدن" },
      { name: "اکسسوری ورزشی", handle: "sports-accessories", description: "کیف ورزشی، کلاه و جوراب" },
    ],
  },
  {
    name: "تخفیف‌ها",
    handle: "sale",
    description: "محصولات تخفیف‌دار و پیشنهادهای ویژه",
  },
  {
    name: "جدیدترین‌ها",
    handle: "new-arrivals",
    description: "تازه‌ترین محصولات اضافه‌شده به فروشگاه",
  },
]

type ExistingCategory = {
  id: string
  handle: string
  parent_category_id?: string | null
}

export default async function seedApparelCategories({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const refreshCategories = async () => {
    const { data } = await query.graph({
      entity: "product_category",
      fields: ["id", "handle", "parent_category_id"],
    })
    return data as ExistingCategory[]
  }

  let existing = await refreshCategories()
  let created = 0
  let reused = 0
  let reconciled = 0

  const ensureCategory = async (
    node: CategoryNode,
    parentCategoryId?: string
  ): Promise<void> => {
    let category = existing.find((item) => item.handle === node.handle)

    if (!category) {
      await createProductCategoriesWorkflow(container).run({
        input: {
          product_categories: [{
            name: node.name,
            handle: node.handle,
            description: node.description,
            is_active: true,
            is_internal: false,
            ...(parentCategoryId ? { parent_category_id: parentCategoryId } : {}),
          }],
        },
      })
      existing = await refreshCategories()
      category = existing.find((item) => item.handle === node.handle)
      if (!category) {
        throw new Error(`Category "${node.handle}" was not returned after creation.`)
      }
      created += 1
      logger.info(`Created category: ${node.name} (${node.handle})`)
    } else {
      reused += 1
      const parentUpdate = getParentCategoryUpdate(
        category.parent_category_id,
        parentCategoryId
      )

      if (parentUpdate) {
        await updateProductCategoriesWorkflow(container).run({
          input: {
            selector: { id: category.id },
            update: parentUpdate,
          },
        })
        existing = await refreshCategories()
        category = existing.find((item) => item.handle === node.handle)
        if (!category) {
          throw new Error(
            `Category "${node.handle}" was not returned after parent reconciliation.`
          )
        }
        reconciled += 1
        logger.info(`Reconciled parent for category: ${node.name} (${node.handle})`)
      }
    }

    for (const child of node.children ?? []) {
      await ensureCategory(child, category.id)
    }
  }

  for (const root of CATEGORY_TREE) {
    await ensureCategory(root)
  }

  logger.info(
    `Category provisioning complete. Created: ${created}; reused: ${reused}; parent relationships reconciled: ${reconciled}; total in taxonomy: ${created + reused}.`
  )
}
