import { sdk } from "@lib/config"
import { getCartId } from "@lib/data/cookies"
import { getRegion } from "@lib/data/regions"
import { HttpTypes } from "@medusajs/types"
import { activateCart, MAX_LINE_ITEM_QUANTITY } from "@lib/util/server-cart"
import { getRequestOrigin } from "@lib/util/site"
import { isEqual } from "lodash"
import { canFulfillVariantQuantity } from "@lib/util/stock-validation.mjs"
import { NextRequest, NextResponse } from "next/server"

const resolveVariant = async (form: FormData, regionId: string) => {
  const productId = form.get("product_id")?.toString()
  if (!productId) {
    return undefined
  }

  const selectedOptions: Record<string, string> = {}
  form.forEach((value, key) => {
    const match = key.match(/^options\[(.+)\]$/)
    if (match) {
      selectedOptions[match[1]] = value.toString()
    }
  })

  const { product } = await sdk.store.product.retrieve(productId, {
    region_id: regionId,
    fields:
      "id,*variants,*variants.options,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder",
  })

  if (Object.keys(selectedOptions).length > 0) {
    return product.variants?.find((variant: HttpTypes.StoreProductVariant) =>
      isEqual(
        Object.fromEntries(
          (variant.options ?? []).map((o) => [o.option_id, o.value])
        ),
        selectedOptions
      )
    )
  }

  const variantId = form.get("variant_id")?.toString()
  return product.variants?.find((variant) => variant.id === variantId)
}

const addLineItem = async (
  cartId: string | undefined,
  regionId: string,
  variantId: string,
  quantity: number
) => {
  const id =
    cartId ?? (await sdk.store.cart.create({ region_id: regionId })).cart.id
  await sdk.store.cart.createLineItem(id, { variant_id: variantId, quantity })
  return id
}

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Could not add item to cart"

/** No-JavaScript add-to-cart: the product page form posts here. */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ countryCode: string }> }
) {
  const { countryCode } = await params
  const region = await getRegion(countryCode)
  if (!region) {
    return new NextResponse("Unknown country code", { status: 404 })
  }

  const form = await request.formData()
  const quantity = Math.min(
    Math.max(parseInt(form.get("quantity")?.toString() ?? "1", 10) || 1, 1),
    MAX_LINE_ITEM_QUANTITY
  )

  let variant: HttpTypes.StoreProductVariant | undefined
  try {
    variant = await resolveVariant(form, region.id)
  } catch {
    return new NextResponse("Product not found", { status: 404 })
  }
  if (!variant?.id) {
    return new NextResponse("Select a valid product variant", { status: 400 })
  }
  if (!canFulfillVariantQuantity(variant, quantity)) {
    return new NextResponse("This variant is no longer available in the requested quantity", { status: 409 })
  }

  const existingCartId = await getCartId()
  let cartId: string
  try {
    cartId = await addLineItem(existingCartId, region.id, variant.id, quantity)
  } catch (error) {
    if (!existingCartId) {
      return new NextResponse(errorMessage(error), { status: 400 })
    }
    // The stored cart may be completed or belong to another region.
    try {
      cartId = await addLineItem(undefined, region.id, variant.id, quantity)
    } catch (retryError) {
      return new NextResponse(errorMessage(retryError), { status: 400 })
    }
  }

  await activateCart(cartId)

  return NextResponse.redirect(
    `${getRequestOrigin(request)}/${countryCode}/cart`,
    303
  )
}
