# Operations — Candy daily workflow

Daily COD operations for candy. Customers agree on WhatsApp. Only the family records a sale. No courier API.

## Access

| Role | Can |
|------|-----|
| **Owner** | Orders, deliveries, catalogue, settings, zones, COD reconciliation |
| **Operator** | Orders, deliveries, catalogue (as granted), zones |

Accounts come from `npm run db:seed` + `CANDY_BOOTSTRAP_*` env vars. No public signup.

Contact shown to customers: **+212 603-471007** (override via `NEXT_PUBLIC_CANDY_*`). Basket checkout uses `CANDY_WHATSAPP_TEST` while `CANDY_ORDER_MODE=test`, and `NEXT_PUBLIC_CANDY_WHATSAPP` in live mode. On the working local shop, that test recipient is the owner number **212603471007**. Automated tests keep the dummy recipient `212000000001`.

## Daily checklist

1. **WhatsApp agreement** — The customer sends the basket message. Talk about price, availability and delivery. If there is no agreement, do nothing on the website.
2. **Record the sale** — Admin → Commandes → + Nouvelle commande. Enter the agreed items, prices and delivery fee.
3. **Prepare** — The recorded order starts as À préparer.
4. **Delivery** — Admin → Livraisons → + Nouvelle livraison. Record the actual date, carrier, outcome and cash only when it is collected.
5. **COD settlement** — The owner reconciles collected / remitted / discrepancy.

## Inventory

Stock tables stay in the database as historical, read-only data. Quotes, manual sales and status changes do not reserve, consume or restock units. An orderable item with no stock row can still be sold.

## Order mode

`CANDY_ORDER_MODE`:

- `disabled` — browse only; basket checkout stays closed
- `test` — WhatsApp checkout uses the test recipient; dashboard counts test admin orders
- `live` — WhatsApp checkout uses `NEXT_PUBLIC_CANDY_WHATSAPP`

Website visitors never create database orders. `POST /api/orders` returns 410.

Daily boutique visitors are counted with an anonymous first-party cookie. The dashboard shows today’s unique browsers, the period total, and a day-by-day chart in Africa/Casablanca. Admin pages are not counted.

## Prices

Edit catalogue prices in Admin → Produits or Coffrets. Editing a recorded sale never changes the public catalogue.

## Customer copy

Never tell shoppers that WhatsApp Send created an order. The site cannot know whether the message was sent.
