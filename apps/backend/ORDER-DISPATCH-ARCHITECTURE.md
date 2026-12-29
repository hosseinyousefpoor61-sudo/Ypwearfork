# Online order dispatch architecture

## Status and scope

Status: proposed implementation contract. This document does not claim that dispatch, carrier integration, or ERPNext synchronization is implemented.

The backend is Medusa v2.25.6. Its source tree already provides the standard extension points for Admin customizations (`src/admin`), API routes (`src/api`), workflows (`src/workflows`), and custom modules (`src/modules`). The current repository contains only the starter examples in those areas; no project-specific dispatch module or carrier provider was found during this audit.

The dispatch workspace belongs in the Medusa Admin because this repository owns the online storefront and its merchant-facing operations UI. ERPNext remains the ERP system of record. This is not a claim that the Medusa Admin is the ERPNext Desk.

## System ownership

| Concern | System of record | Medusa responsibility |
|---|---|---|
| Customer-facing cart and checkout | Medusa commerce flow | Capture and validate customer intent |
| Native online order and order items | Medusa Order module, mirrored to ERPNext | Keep native order records; publish an idempotent ERP event |
| Product/variant identity | ERPNext, projected into Medusa | Display mapped products and variants |
| Branch, warehouse and sellable stock | ERPNext | Read availability; never independently author stock |
| Reservation and release | ERPNext reservation service | Request and track reservation outcome |
| Accounting, purchase cost and settlement | ERPNext | Do not create a second ledger |
| Packing, carrier handoff and operational shipment evidence | ERPNext fulfillment operations, coordinated with Medusa | Admin workspace and status projection |
| Customer-facing fulfillment/tracking | Medusa fulfillment records plus carrier tracking reference | Display customer-safe status and tracking |

A Medusa order is the native commerce record, not a second accounting ledger. ERPNext is authoritative for branch allocation, stock reservation, financial postings and operational fulfillment acceptance. The integration must reconcile both sides by immutable external IDs.

## Core design

1. Use Medusa's native Order and Fulfillment modules for order and fulfillment records.
2. Add a focused custom Dispatch module only for information that the native fulfillment model does not own: packing work state, package handoff evidence, carrier reference, dispatch event history, exception codes and ERP synchronization state.
3. Link every dispatch to a Medusa order and fulfillment ID and an ERPNext order/dispatch reference. Do not copy full order or inventory tables into the custom module.
4. Support multiple fulfillments per order. A branch split is represented by distinct ERP-accepted fulfillment allocations; never infer a branch from a storefront default or from user input alone.
5. The branch/warehouse assigned by ERPNext reservation/fulfillment response is authoritative. If the branch is missing, inactive, inaccessible to the operator, or inconsistent with the reservation, stop dispatch creation.
6. Use Medusa Admin route extensions for the dispatch list/detail workspace and API routes for validated commands. Use Medusa workflows for multi-step operations and compensations.
7. Keep carrier integration behind a typed provider interface. The first release may support manual carrier selection and tracking entry; do not pretend a carrier API is connected until credentials, contract tests and provider-specific callbacks are implemented.

## Dispatch lifecycle

The operational state machine is separate from the Medusa order status and from the carrier's raw status:

- `pending_allocation`: order exists; ERPNext branch allocation/reservation is not confirmed.
- `ready_to_pack`: ERPNext has accepted the allocation and the required items are available for this fulfillment.
- `packing`: an authorized branch operator has claimed the work.
- `packed`: package contents and package count have been confirmed.
- `handoff_pending`: carrier and shipment metadata are recorded, but handoff is not yet evidenced.
- `dispatched`: handoff evidence is recorded and ERPNext accepted the dispatch event.
- `in_transit`, `out_for_delivery`, `delivered`: normalized carrier/customer tracking projection.
- `exception`: an operational or carrier exception requires resolution.
- `cancelled`: dispatch was cancelled before irreversible carrier handoff, with ERPNext release/void confirmation.
- `return_initiated`, `returned`: return workflow is recorded separately; returned stock is not sellable until ERPNext receives and inspects it.

Transitions must be explicit and validated server-side. A carrier webhook cannot directly set internal packing or ERP acceptance states. Raw carrier events are retained and mapped through a provider-specific adapter.

## Required operator capabilities

- List and filter online orders by branch, fulfillment state, payment state, date, carrier and exception.
- Open an order and inspect its native items, ERP allocation, reservation status and fulfillment split.
- Claim/release packing work with branch-scoped authorization.
- Verify picked quantities against the accepted fulfillment allocation; over-picking and cross-branch substitution are rejected.
- Record package count, dimensions/weight when available, packing notes and evidence references.
- Select an enabled carrier/service, enter or receive a tracking number, and record label/handoff evidence.
- View append-only shipment status history, ERP synchronization status and retryable failures.
- Record exceptions, cancellations, partial shipments and return initiation.
- Export/print a packing slip only from the accepted fulfillment snapshot.

The UI must be Persian-first and RTL. All authorization and state validation remain on the server; hiding a button is not authorization.

## Data contract

The custom Dispatch aggregate should contain only:

- `id`, `order_id`, `fulfillment_id`, `erpnext_order_id`, `erpnext_dispatch_id`
- `branch_id` and `warehouse_id` returned by ERPNext, with source/version metadata
- `status`, `version`, `created_at`, `updated_at`
- `carrier_code`, `service_code`, `tracking_number`, `label_reference`
- `package_count`, optional measured weight/dimensions, packing notes
- `last_erp_sync_state`, `last_erp_sync_at`, `last_error_code` (never secrets)
- immutable dispatch events with actor, branch, from/to state, reason, correlation ID, timestamp and source

Do not store payment credentials, full card data, ERP API secrets, or duplicate accounting lines. Store document references and minimal operational evidence only.

## API and workflow boundaries

Suggested command surface (exact routes are finalized with the implementation):

- `GET /admin/dispatches`: paginated, permission-filtered list.
- `GET /admin/dispatches/:id`: detail and event history.
- `POST /admin/orders/:id/dispatches`: create dispatch from a confirmed native fulfillment and ERP allocation.
- `POST /admin/dispatches/:id/claim`
- `POST /admin/dispatches/:id/pack`
- `POST /admin/dispatches/:id/handoff`
- `POST /admin/dispatches/:id/cancel`
- `POST /admin/dispatches/:id/exception`
- `POST /admin/carrier-events/:provider`: authenticated provider webhook endpoint.

Every mutating command requires an idempotency key and a canonical request fingerprint. Claim the key atomically using a database uniqueness constraint. Reusing the same key with a different payload is a conflict. An in-flight duplicate must not execute a second side effect. Persist intent/outbox state before calling ERPNext or a carrier; timeout means outcome unknown, not failed. Resolve unknown outcomes by querying the remote system using the stable external reference before retrying.

Use an outbox/inbox pattern for ERPNext and carrier events. Verify webhook signatures, timestamp/replay window and provider identity. Validate external payloads at the boundary. Keep raw event IDs and payload hashes for deduplication; redact secrets and personal data from logs.

## Authorization

- Use Medusa Admin authentication plus explicit dispatch capabilities.
- Enforce branch scope on every list, read and mutation query; never trust a client-supplied branch ID.
- An operator can act only on branches granted by server-side role/permission data.
- Cross-branch visibility is a separately granted capability, not an implicit consequence of being logged in.
- System integrations use dedicated service identities, least privilege and rotated credentials.
- Record actor identity and authorization decision context in the immutable event history.

## Failure and reconciliation rules

- ERPNext reservation not confirmed: no packing/dispatch.
- ERPNext timeout or ambiguous response: mark synchronization as unknown/pending; query by idempotency key before retrying.
- ERPNext rejects a dispatch: do not mark it dispatched; surface a stable error and allow controlled correction.
- Carrier label creation timeout: query provider by stable client reference before creating another label.
- Duplicate or out-of-order carrier webhook: deduplicate and reject stale transitions; retain the raw event for audit.
- Partial fulfillment: each fulfillment/branch has an independent dispatch lifecycle and tracking reference.
- Cancellation after carrier handoff: do not silently release inventory; use the return/cancellation process confirmed by ERPNext.
- Return received: ERPNext inspection and receipt are required before stock becomes sellable again.

A scheduled reconciliation process must compare Medusa orders/fulfillments, Dispatch aggregates and ERPNext order/reservation/dispatch references. It reports mismatches and proposes safe retries; it must not silently overwrite the authoritative side.

## Acceptance criteria before release

1. No dispatch can be created without a native Medusa fulfillment and confirmed ERPNext allocation.
2. Branch and warehouse come from ERPNext, not a default branch or browser payload.
3. Unauthorized operators cannot list, read, claim, pack or dispatch another branch's work.
4. Same idempotency key and same payload returns the original result; same key with different payload returns conflict.
5. Concurrent claim/pack/handoff commands cannot apply twice or skip a state.
6. A timeout after a remote side effect is resolved by lookup before retry.
7. Partial shipments create independent dispatches and tracking references.
8. Carrier webhook signature, replay, deduplication and out-of-order handling are tested.
9. ERPNext rejects/timeout and carrier failures are visible and recoverable without duplicate shipment or stock movement.
10. Unit, module integration, API integration and browser/mobile RTL tests pass in CI.
11. No accounting or stock ledger is created in Medusa.
12. Deployment, migrations, live ERPNext credentials and carrier credentials require separate reviewed operations.

## Delivery sequence

1. Confirm ERPNext API schema, authentication, idempotency and reservation/dispatch endpoints.
2. Implement and test the ERPNext reservation adapter and its failure semantics.
3. Implement Dispatch module schema/service and state-transition unit tests.
4. Implement workflows and authenticated admin API routes with integration tests.
5. Implement Admin dispatch list/detail UI and branch-scoped actions.
6. Add carrier manual adapter, then provider integrations one at a time.
7. Add reconciliation, operational dashboards and end-to-end tests.
8. Deploy behind a feature flag after migrations and sandbox verification.

No live carrier handoff, ERPNext stock mutation, or production deployment is part of the documentation phase.
