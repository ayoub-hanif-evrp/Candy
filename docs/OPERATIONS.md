# Operations — Candy daily workflow

Daily COD operations for candy. One admin manages orders, stock, and catalogue. No courier API; confirmation is manual (call / WhatsApp).

## Access

| Role | Can |
|------|-----|
| **Owner** | Orders, stock, catalogue, settings, zones |
| **Operator** | Orders, stock, catalogue (as granted), zones |

Accounts come from `npm run db:seed` + `CANDY_BOOTSTRAP_*` env vars. No public signup.

Contact shown to customers: **+212 603-471007** (override via `NEXT_PUBLIC_CANDY_*`).

## Daily checklist

1. **Receive stock** — Admin → Stock → inbound delta with note.
2. **Pending requests** — Admin → Orders → Pending → open detail → WhatsApp/call → Confirm (reserves) or Cancel with reason.
3. **Prepare** — Confirm → Preparing → Ready → packing checklist (bridal includes kessa glove).
4. **Dispatch** — Ready → Dispatched (consumes reserved stock). Note courier ref if useful.
5. **Delivery outcome** — Delivered, or failed → return expected → return received. Restock only with `restock:yes` after inspection.
6. **COD settlement** — Mark collected / remitted / discrepancy (amounts in centimes).

## Inventory

- Pending orders do **not** reserve stock.
- Confirm **reserves**; cancel (if reserved) **releases**; dispatch **consumes**.
- Packs are virtual: availability = min across component units + gifts.

## Order mode

`CANDY_ORDER_MODE`:

- `disabled` — browse only
- `test` — ordering on with placeholder prices/zones (labeled in UI when needed)
- `live` — public ordering; needs priced orderable offers + enabled zones

## Prices

Edit anytime in Admin → Catalogue (MAD centimes). Seed values are placeholders only.

## Customer copy

Never tell shoppers an order is paid, shipped, or guaranteed at submit. Status is **pending confirmation**.
