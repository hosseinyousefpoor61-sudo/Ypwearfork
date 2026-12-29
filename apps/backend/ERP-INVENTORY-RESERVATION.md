# ERPNext inventory reservation integration contract

## Status

Proposed integration contract only. The repository currently has no committed inventory reservation adapter or service. A previously reported local commit `3bb412561a5ea5cfcc2018c9821d7f5c6e7dc0c3` could not be found in the connected GitHub repository or the available agent repository snapshot; it must not be treated as delivered source.

## Ownership

ERPNext is the sole authority for physical stock, branch/warehouse balances, reservation allocation, purchase receiving and stock ledger entries. Medusa may cache/read availability for discovery, but a search result or cart quantity is never proof that inventory can be sold.

Every reservation request must identify the immutable Medusa order/cart intent, SKU/variant, quantity and requested fulfillment constraints. ERPNext returns the authoritative branch/warehouse allocation and a stable reservation reference.

## Operations

- `reserve`: atomically allocate stock for a checkout/order intent.
- `confirm`: bind a valid reservation to the accepted ERPNext sales/order document after the Medusa order is committed.
- `release`: release an unconfirmed reservation after a confirmed cancellation/expiry.
- `get`: retrieve reservation state by stable reservation or idempotency reference.
- `reconcile`: compare local integration records with ERPNext state.

The adapter must not create stock, receive purchase goods, change stock ledger balances or invent a branch. Those operations belong to ERPNext.

## Required request/response semantics

Each command includes:
- stable command idempotency key, reused for retries of the same intent;
- canonical request fingerprint over operation, external order/cart ID, SKU, quantity, constraints and schema version;
- correlation ID and caller/service identity;
- explicit expiry/deadline where applicable.

ERPNext must enforce idempotency atomically. Same key + same fingerprint replays the original outcome. Same key + different fingerprint is a conflict. The adapter must distinguish `succeeded`, `rejected`, `pending` and `unknown`; network timeout is `unknown`, not a safe failure.

Reservation results must include stable reservation ID, state, expiry, allocated SKU/variant, quantity, ERPNext branch and warehouse IDs, and version/updated timestamp. Partial allocation must be explicitly represented and must not be silently treated as full success.

## Lifecycle

1. Before order acceptance, request reservation from ERPNext.
2. Continue only when every required line has a complete, valid reservation (or an explicitly approved partial-order policy).
3. Persist the reservation reference and request fingerprint with the Medusa order integration metadata.
4. Confirm against the ERPNext order document after successful order creation.
5. Release only after a confirmed cancellation/expiry and only if ERPNext confirms the release.
6. On ambiguous outcome, query ERPNext by the stable idempotency/reservation reference before retrying.
7. Reconcile stale, expired, partially allocated and orphaned reservations.

## Safety invariants

- Fail closed: no reservation confirmation means no order fulfillment/dispatch.
- Branch isolation: one branch's stock cannot satisfy another branch's allocation unless ERPNext explicitly returns a cross-branch allocation.
- No negative inventory: concurrent requests must be serialized/atomically guarded by ERPNext.
- No duplicate confirm/release side effects.
- A command key reused with changed payload is rejected.
- No stock quantity is changed locally in Medusa.
- A release timeout is resolved by querying ERPNext before another release attempt.
- Reservation expiry is enforced by ERPNext; local timers are advisory only.
- Credentials remain server-side and are never logged or sent to the storefront.

## Required tests

Unit tests with a deterministic fake ERPNext provider:
- duplicate stock rows aggregate correctly by SKU + branch + warehouse;
- branch balances remain isolated;
- same reserve command/key/payload is idempotent;
- same key with a changed canonical payload conflicts;
- confirm and release are independently idempotent;
- timeout/unknown outcome triggers lookup before retry;
- expired, rejected, partial and malformed provider responses fail closed;
- invalid quantities, missing SKU and mismatched variant mappings are rejected.

Integration tests against an ERPNext sandbox:
- concurrent reservations cannot oversell;
- reserve/confirm/release state is consistent after retries and worker restarts;
- Medusa order cancellation releases only its own reservation;
- partial fulfillment remains branch-separated;
- reconciliation detects orphaned or divergent references.

## Configuration and rollout

Use a dedicated server-side ERPNext service identity, explicit base URL, secret reference, timeout and retry policy. Keep the provider disabled by default until credentials, endpoint schemas, sandbox tests, security review and reconciliation are complete. Never claim production readiness from fake-provider tests alone.
