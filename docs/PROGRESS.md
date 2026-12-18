# Progress — Candy

Last updated: 2026-12-18 — contact, placeholder prices, product copy, single-operator admin.

## Latest pass

- [x] Contact / WhatsApp **+212 603-471007**
- [x] Placeholder MAD prices seeded + fixtures (editable in Admin → Catalogue)
- [x] Smart FR/AR descriptions for 7 products + 3 packs
- [x] Scrubbed family / lawyer / CNDP customer-facing copy; single-operator admin wording
- [x] Trust pages: contact, livraison, retours, CGV, confidentialité, suivi
- [x] WhatsApp FAB; free-shipping threshold env; gift note on checkout
- [x] Live order no longer blocked on privacy checkbox

## Prompt 01–04

Foundation + homepage + browse storefront. P03 3D removed — photography only.

## Prompt 05 — cart + COD UX

- [x] Cart (`localStorage`), `/panier`, bag badge
- [x] Checkout `/commande` + opaque receipt token
- [x] Quote / orders / zones APIs; FR/AR messages

## Prompt 06 — backend, admin, launch docs

- [x] Prisma + SQLite + seed
- [x] Inventory: pending-not-reserved → confirm reserve → dispatch consume
- [x] Auth.js admin; dashboard, orders, stock, catalogue, settings
- [x] `OPERATIONS.md`, `DEPLOYMENT.md`, `LAUNCH_CHECKLIST.md`
- [x] Order mode `disabled|test|live`

## Verification (2026-12-18)

| Command | Result |
|---------|--------|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run test:unit` | **14 passed** |
| `npm run build` | pass |

Playwright E2E / screenshots: not run (Chromium not installed in this env).

### Local preview

```bash
cp .env.example .env
npx prisma migrate dev
npm run db:seed
npm run dev
```

- Shop: `/fr` · bag `/fr/panier` · checkout `/fr/commande`
- Admin: `/fr/admin/login` (bootstrap emails from env)
- Contact: **+212 603-471007**
