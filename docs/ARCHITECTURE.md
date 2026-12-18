# Architecture — Candy (P01–P06)

## High-level

```
src/
  app/
    [locale]/          # Storefront + admin (next-intl)
      panier/          # Bag
      commande/        # COD checkout + confirmation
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
2. `POST /api/quote` resolves server prices, zones, stock; returns fingerprint.
3. `POST /api/orders` re-quotes, validates phone/zone/notice, creates `PENDING_CONFIRMATION` (no reservation).
4. Admin confirms → reserve; dispatch → consume; returns restock only after inspection.

## Data

- **Canonical catalogue** (IDs, recipes, photos): `src/fixtures/catalogue.ts`
- **Commercial overlay** (price, orderable, published): `CatalogueCommercial`
- **Stock units**: 7 products + `kessa-glove`
- **Orders**: immutable line snapshots + status history + COD settlement fields

## Auth

Auth.js (NextAuth v5) credentials → JWT session. Roles: `owner`, `operator`. Bootstrap via seed env vars only.

## Order mode gate

`CANDY_ORDER_MODE=disabled|test|live` enforced on quote/submit. Seed prices are placeholders; edit in Admin → Catalogue. Public contact defaults to +212 603-471007.

## No 3D / WebGL

Photography and static media only. Do not add `three` / R3F.
