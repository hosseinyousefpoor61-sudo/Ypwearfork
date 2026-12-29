# ERP-to-store clothing catalogue contract

## Ownership boundary

The ERP is the authoritative system for purchase receiving, product identity,
variant definitions, stock quantities, warehouse/branch ownership, cost and
approved selling price. The storefront is a presentation and customer-order
channel; it must not become a second purchasing, accounting or independent
stock ledger.

This repository contains the storefront and its Medusa catalogue/search
projection. The ERP purchasing form and purchase-receipt transaction belong
in the ERP repository that owns procurement and inventory. This contract
defines the ERP-to-store data boundary; it does not claim that a production
ERP connection or authenticated webhook is already configured.

## Product and variant model

A product is the design/model and its public content. A variant is one real
purchasable combination, normally Color × Size. Inventory is held per variant
and per ERP branch/location.

Product data includes a stable ERP product ID, title, handle, description,
publication state, mapped store categories, brand, audience, season,
collection, fit, material/composition, pattern, garment attributes, SEO
content and product media.

Each variant includes a stable ERP variant ID, SKU/barcode, actual selected
option values, optional size measurements, color-specific media association,
backorder policy and inventory by branch/location. Purchase receipt/line IDs
are retained for traceability and never shown publicly.

A color-size cell without a real variant must not be generated. A variant
with zero sellable quantity must not contribute selectable filters unless
ERP explicitly marks it as backorderable/preorderable.

## ERP purchase receiving form

The receiving workflow should be a guided, mobile-friendly form:

1. Purchase header: supplier, purchase document/reference, receiving date,
   receiving branch/location, currency and responsible operator.
2. Product identity: select an existing model or create one; assign one or
   more store categories, brand, audience, season, fit and material.
3. Options: define the actual colors and sizes received. Do not force a
   universal size list; sizing systems vary by product/category.
4. Variant matrix: colors as rows and sizes as columns. Each populated cell
   captures received quantity, SKU/barcode, optional unit cost and size
   measurements. An empty cell means no variant; zero means an existing
   variant with no sellable stock.
5. Media: upload hero images and attach color-specific images; support
   front/back/detail/model views, ordering, alt text and primary image.
6. Review: validate required fields, duplicate SKUs, duplicate color-size
   combinations, quantities, category mapping and missing media. Save the
   receipt first; publish only when required product content is complete and
   the configured approval is satisfied.

Bulk entry should support spreadsheet paste, copying values across sizes,
keyboard navigation, adding/removing size columns and color rows, and
per-cell editing. On mobile, use a compact row editor rather than forcing a
wide spreadsheet.

## Store publication and synchronization

- The ERP receipt is the source event. Re-delivery of the same event/document
  must be idempotent.
- Map stable ERP product/variant IDs to stable Medusa IDs; never create
  duplicates on retry.
- Validate category mappings; publish only into explicitly assigned active
  categories.
- Sync image assets and color associations using stable media references.
- Publish variant availability per ERP location and sales channel; refresh
  search facets when inventory changes.
- Cart/checkout must revalidate and reserve stock with the ERP before order
  confirmation. A stale search facet is never proof that stock can be sold.
- ERP remains authoritative for purchase cost, price approval, stock,
  reservations, orders, accounting and fulfillment. Storefront data is a
  read projection and must reconcile against ERP.
- Each inbound message carries event ID, source document ID, schema version
  and timestamp. Reject stale versions and record failures for retry.

## Search-index cutover and channel scope

The search index stores a projection; restarting Medusa does not automatically
rebuild an already populated index. After deploying the availability-aware
facet transform, an operator must open Medusa Admin → Settings → Search →
product → Reindex, request a full rebuild (no partial filters), and wait until
the index reports Ready. The index then stays current through product,
variant, inventory-item and inventory-level events.

The current implementation aggregates availability across the sales channels
linked to a product. The starter currently seeds one default sales channel.
If the store later exposes multiple channels with different stock visibility,
the facet projection must become channel-specific before those channels are
enabled; a union across channels is not an authoritative channel-level
availability check.

## Variant matrix example

| رنگ | XS | S | M | L | XL |
|---|---:|---:|---:|---:|---:|
| مشکی | — | 4 | 8 | 2 | — |
| سفید | — | 0 | 3 | 5 | — |
| سرمه‌ای | — | — | 2 | — | — |

A dash means no actual variant exists. Zero means the variant exists but has
no sellable stock. Store filters should show a value only when at least one
matching purchasable variant exists in the current search/category result set.

## Security and operations

Authenticate ERP events with a dedicated service identity and signed
requests. Never expose ERP credentials in storefront code. Enforce idempotency
with a unique external event/document key and payload hash; reusing a key with
a different payload is a conflict. Record correlation IDs and sync outcomes,
and provide reconciliation for products, variants, stock and media.
