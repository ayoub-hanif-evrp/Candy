# Architecture — Candy (P01–P06)

## High-level

```
src/
  app/
    [locale]/          # Storefront + admin (next-intl)
      panier/          # Bag
      commande/        # Redirects to panier; historical receipts stay on confirmation
      admin/           # Operator workspace
      contact/ livraison/ retours/ cgv/ confidentialite/ suivi/
    api/
      quote/ orders/ zones/ orders/track/ auth/
  components/
    cart/ storefront/ admin/ ui/ brand/
  lib/
    cart/              # Client cart pure functions
    commerce/          # Quote, submit, inventory, contracts
    catalogue.ts       # Fixture recipes + media
    db.ts              # Prisma client
  auth.ts              # Auth.js credentials (JWT)
prisma/                # Schema + SQLite migrations
messages/              # fr / ar
```

## Commerce flow

1. Client cart stores `{id, kind, qty}` in `localStorage` only.
2. `POST /api/quote` resolves server prices without stock checks; returns fingerprint.
3. The basket builds a WhatsApp message. Public `POST /api/orders` returns 410.
4. Admin records an agreed sale, then records delivery and cash separately. Stock is not reserved or consumed.

## Data

- **Canonical catalogue** (IDs, recipes, photos): `src/fixtures/catalogue.ts`
- **Commercial overlay** (price, orderable, published): `CatalogueCommercial`
- **Stock units**: historical rows kept read-only; pack recipes still map `stockUnitId` to catalogue item IDs
- **Orders**: `source=web` historical submissions stay stored and out of the new dashboard; `source=admin` sales are family-recorded

## Auth

Auth.js (NextAuth v5) credentials → JWT session. Roles: `owner`, `operator`. Bootstrap via seed env vars only.

## Order mode gate

`CANDY_ORDER_MODE=disabled|test|live` enforced on quote/submit. Seed prices are placeholders; edit in Admin → Catalogue. Public contact defaults to +212 603-471007.

## No 3D / WebGL

Photography and static media only. Do not add `three` / R3F.
