# Launch checklist

Do not set `CANDY_ORDER_MODE=live` until the items below are done.

## Commercial

- [ ] Prices reviewed in Admin → Catalogue (placeholders are fine until you change them)
- [ ] Stock counts entered (Admin → Stock)
- [ ] Pack contents match physical kits (bridal includes kessa glove)
- [ ] Delivery zones + fees enabled (Admin → Settings)
- [ ] Product/pack copy approved (no hair-loss medical claims)
- [ ] Public contact correct: WhatsApp / phone **+212 603-471007**

## Technical

- [ ] Production durable DB (Postgres recommended — not SQLite on ephemeral disk)
- [ ] Strong `AUTH_SECRET`; bootstrap passwords changed
- [ ] Staging end-to-end test order
- [ ] Backups / restore known for the host
- [ ] Dev labs off in production (`CANDY_ENABLE_DEV_LABS` unset)
- [ ] Explicit go-live: `CANDY_ORDER_MODE=live`

## Explicit non-goals until separately approved

- Card / online payment
- SMS / WhatsApp / email automation
- Ad pixels / campaign spend
- Public deployment by an agent
