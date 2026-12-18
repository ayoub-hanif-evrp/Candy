# Progress — Candy

Last updated: 2026-12-18 after Prompt 05 + 06 COD operations implementation.

## Prompt 01–04

Completed earlier (foundation, homepage, browse storefront). P03 3D removed per founder — photography only.

## Prompt 05 — cart + COD UX

Status: **complete** (UX + contracts + APIs wired).

- [x] Cart state (`localStorage`, merge/qty/purge), `/panier`, header bag badge
- [x] Checkout `/commande` + confirmation receipt via opaque token
- [x] Zod quote/submit contracts; `POST /api/quote`, `/api/orders`, `/api/zones`
- [x] Add-to-bag only when commercial overlay is priced + orderable + mode enabled
- [x] FR/AR messages

## Prompt 06 — backend, admin, launch docs

Status: **complete** for local durable operations; **blocked for live** until founder prices/legal/host.

- [x] Prisma schema + SQLite migration + seed (test prices only when `CANDY_ORDER_MODE=test`)
- [x] Inventory: pending-not-reserved; confirm reserve; dispatch consume; inspection restock
- [x] Auth.js admin (`owner` / `operator`); `/admin` dashboard, orders, stock, catalogue, settings
- [x] Launch docs: `OPERATIONS.md`, `DEPLOYMENT.md`, `LAUNCH_CHECKLIST.md`
- [x] Order mode gate `disabled|test|live`

## Verification (2026-12-18)

| Command | Result |
|---------|--------|
| `npm run test:unit` | **14 passed** |
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run build` | pass |
| Playwright E2E / screenshots | **not run** — Chromium headless historically missing in this env; re-run with `npx playwright install` then `npm test` |

### Local preview

```bash
cp .env.example .env   # then set secrets + CANDY_ORDER_MODE=test
npx prisma migrate dev
npm run db:seed
npm run dev
```

- FR shop: `/fr` · bag `/fr/panier` · checkout `/fr/commande`
- Admin login: `/fr/admin/login` (bootstrap emails from env — change immediately)
- Test mode shows synthetic prices labeled in UI — **not** live commercial prices

## Founder inputs still required for live

See `docs/LAUNCH_CHECKLIST.md`: real prices, stock, zones, privacy/CNDP, production DB, explicit `CANDY_ORDER_MODE=live`.

## Suggested checkpoint commit (do not create unless asked)

```
feat: guest COD cart, durable orders, and family admin workspace
```
