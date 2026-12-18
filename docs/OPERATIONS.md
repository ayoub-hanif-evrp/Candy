# Operations — Candy family workflow

Daily COD operations for a small family business. No courier API; confirmation is manual.

## Roles

| Role | Can |
|------|-----|
| **Owner** | All operator tasks + settings (seller contact, privacy approval flag), user bootstrap via seed |
| **Operator** | Orders, stock movements, catalogue price/orderable (as granted), zones |

No public self-signup. Accounts come from `npm run db:seed` + `CANDY_BOOTSTRAP_*` env vars.

## Daily checklist

1. **Receive stock** — Admin → Stock → inbound delta with note; never overwrite ledger blindly.
2. **Pending requests** — Admin → Orders → filter Pending → open detail → call customer on approved channel → Confirm (reserves stock) or Cancel with reason.
3. **Prepare** — Confirm → Preparing → Ready → packing checklist from order snapshot (includes bridal glove when applicable).
4. **Dispatch** — Ready → Dispatched (consumes reserved stock once). Record courier ref manually if useful.
5. **Delivery outcome** — Delivered, or Delivery failed → Return expected → Return received. Restock only when reason includes `restock:yes` after physical inspection.
6. **COD settlement** — Separate from shipment: mark reported collected / remitted / discrepancy with amounts in centimes.

## Inventory policy

- Pending orders do **not** reserve stock.
- Confirm **atomically reserves**; cancel (if reserved) **releases**; dispatch **consumes**.
- Packs are virtual: availability = min floor across component units + gifts.
- Shared SKUs (e.g. Naffa in packs + standalone) aggregate demand before checks.

## Order mode

`CANDY_ORDER_MODE`:

- `disabled` — browse only (default for unknown envs)
- `test` — synthetic seed prices/zones; labeled in UI
- `live` — requires priced orderable offers, enabled zones, privacy approval flag, and founder legal checks

## Customer copy

Never tell shoppers an order is paid, shipped, or guaranteed at submit time. Status is **pending confirmation**.
