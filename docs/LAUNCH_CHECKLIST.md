# Launch checklist — founder gates

Code completion ≠ live shop. Do not set `CANDY_ORDER_MODE=live` until every item below is truly done.

## Commercial data

- [ ] Approved MAD prices for each of 7 products + 3 packs (entered in Admin → Catalogue)
- [ ] Finished-unit stock counts entered (Admin → Stock)
- [ ] Pack recipes still match physical contents (bridal includes kessa glove)
- [ ] Delivery zones + real fees enabled (Admin → Settings)
- [ ] Public product/pack copy and labels approved (no hair-loss claims)

## Legal / privacy (outside this app)

- [ ] Moroccan distance-sale / seller disclosures reviewed with qualified advice
- [ ] CNDP / Law 09-08 procedures for personal data (name, phone, address)
- [ ] Privacy notice + retention policy approved; mark flag in admin only after that
- [ ] Courier data-sharing terms understood

## Technical

- [ ] Production Postgres (or other durable DB) provisioned — not SQLite on ephemeral disk
- [ ] Strong `AUTH_SECRET`; no default bootstrap passwords
- [ ] `CANDY_ORDER_MODE=disabled` on public preview until go-live
- [ ] Staging end-to-end test order with synthetic data
- [ ] Backups / restore drill documented for the chosen host
- [ ] Dev labs remain off in production (`CANDY_ENABLE_DEV_LABS` unset)

## Explicit non-goals until separately approved

- Card/online payment
- SMS / WhatsApp / email automation
- Ad pixels / campaign spend
- Public deployment by an agent
