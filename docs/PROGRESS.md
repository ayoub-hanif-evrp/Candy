# Progress — Candy

Last updated: 2026-12-21 — WhatsApp order message restructured.

## WhatsApp order message

- Basket checkout now sends a structured French and Arabic WhatsApp message: greeting, numbered items with quantity, unit price and line total, then a recap with the estimated subtotal.
- Checked the prefilled text on `/fr/panier` and `/ar/panier` without opening WhatsApp. Copy fallback still shows the full message if clipboard access fails.
- `npm run lint`, `npm run typecheck` and unit tests (27 passed) succeeded.

## Daily visitors

- The admin dashboard now shows today’s unique boutique browsers, the period total, and a day-by-day chart in Africa/Casablanca.
- Counting uses an anonymous first-party cookie. No names, phones, carts, or IP addresses are stored. Admin pages are not counted.
- Backup `backups/pre-visitors-20261221-004739.db` was taken before the additive visitor tables.
- Checked `/fr/admin` and `/ar/admin` at desktop and 390px on the working database after a storefront visit. Repeat visits stayed at 1. `npm run lint`, `npm run typecheck`, unit tests (27 passed) and `tests/admin-visitors.spec.ts` passed.

## Product page

- Removed the containing-coffrets block and the extra story photograph from `/produits/[slug]`.
- The page now shows product information, then related products from the catalogue record.
- WhatsApp prefill text comes from `messages/{fr,ar}.json`.
- Gallery photographs are slightly smaller: 296px on mobile, 448px on desktop. Related product photos sit in a narrower grid.
- Checked French and Arabic serum pages at desktop and 390px, plus the coffret gallery. `npm run lint` and `npm run typecheck` passed.

## Prompt 09 v2 — WhatsApp checkout and six-page admin

- [x] Backup `backups/pre-p09-20261220-193328.db` restored into a disposable copy before the additive order migration
- [x] Six admin destinations on desktop and mobile; stock and media-library pages redirect
- [x] Products, coffrets and categories simplified; composition edits stay in a dialog
- [x] Public checkout opens WhatsApp; `/commande` returns to the panier; `POST /api/orders` returns 410
- [x] Only the admin records agreed sales; dashboard totals use admin-entered orders
- [x] Woven panier and illustrated WhatsApp girl kept

### Verification

| Check | Result |
|-------|--------|
| Working catalogue after tests | 17 items, 7 published products, 3 published packs, 0 orders |
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm run test:unit` | 24 passed |
| `npm run build` | pass |
| Playwright against isolated `prisma/test.db` | 36 passed, 1 skipped |
| WhatsApp handoff FR/AR | intercepted `wa.me/212000000001`; 2 × 95,50 DH + 389 DH box = 580 DH; cart kept; no new orders |
| Manual sale on isolated data | double save created one admin order at the agreed price; catalogue price unchanged |
| Family demo | bilingual product publish/unpublish on isolated data |
| Screenshots | `artifacts/p09/` FR/AR admin at 390 and 1440, products at 320, panier FR 1440/390/320 and AR 390 |
| Browser check on working `prisma/dev.db` | FR/AR panier WhatsApp CTA, six-link admin, empty dashboard, products, packs, categories |

## Storefront redesign

## Storefront redesign

- [x] Light design system, typography, spacing
- [x] Header, footer, WhatsApp control
- [x] Homepage hierarchy: hero, coffrets, soins, story, reassurance
- [x] Product and gift-box detail pages with gallery left / information right
- [x] Collection, boutique, cart, checkout restyle
- [x] French and Arabic copy for the new structure

## Premium product experience

- [x] Shared `ProductDetailLayout` for products and gift boxes
- [x] Compact product gallery sized for a standard browser window, zoom inside the photograph, refined thumbnails and lightbox
- [x] Header panier restored to the woven basket icon; WhatsApp control restored to the illustrated girl mark
- [x] Purchase row, cart quantity limits, add-to-bag feedback, sticky mobile bar
- [x] Distinct accordion copy; internal honesty guidelines removed from the storefront
- [x] Pack contents grid, related coffrets, complementary products
- [x] Storefront prices from the commercial overlay only

## Prompt 08 — admin dashboard and editable catalogue

- [x] Backup and restore check of `prisma/dev.db` before schema work
- [x] Create-only bootstrap seed; demo seed refused on the working database
- [x] Additive catalog schema, create-only import, rollback notes in `docs/CATALOG_ROLLBACK.md`
- [x] Database-backed storefront catalogue, search, filters, cart IDs and sitemap
- [x] Admin workspace: dashboard, products, categories, collections, packs, media, stock, orders, COD, boutique, settings
- [x] Draft vs published content, including draft price until publish
- [x] Phone family demo on an isolated copy of the database
- [x] Brand panier and WhatsApp girl assets preserved
- [x] Gallery roles, card/detail crop previews, upload retry, pack recipe labels

### Verification

| Check | Result |
|-------|--------|
| Working catalogue after tests | 7 published products, 3 published packs, 1 accessory; 0 orders |
| Import twice on a copy | 0 creates, identities/prices/stock unchanged |
| Seed rerun on a copy | edited stock 11, fee 1111 and privacy date preserved |
| Isolated last-unit confirmations | exactly one succeeded; cancel released the reservation |
| Failed dispatch after reserved stock removed | order stayed `READY_FOR_DISPATCH`, on-hand unchanged |
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run test:unit` | 21 passed |
| Playwright against isolated `:3000` / `prisma/test.db` | 31 passed, 1 skipped; working `prisma/dev.db` unchanged |
| Family demo | category, FR/AR product, five photos, 95,50 DH, stock 4, publish, basket, unpublish, FR/AR 404 |
| Missing product slug | HTTP 404 |
| `npm run build` | pass |
| Screenshots | `artifacts/p08/` FR/AR admin and storefront at 390 and 1440, plus 320 / 768 / 1366 storefront spot checks |
| Header panier / WhatsApp girl | `/brand/panier-icon.png` and `/brand/whatsapp-icon.png` |

## Remaining notes

- Naffa still has a single photograph. Hammam has a closed packshot plus the existing riad lifestyle plate.
- No verified ingredient lists, weights, or detailed application protocols were available, so those sections are omitted.
- Route-level `loading.tsx` on product/pack slug segments still turns `notFound()` into HTTP 200, so those files remain omitted.
- Local `.env` uses `CANDY_ORDER_MODE=test`. Working-shop WhatsApp checkout is pointed at the owner number `212603471007`. Playwright stays on dummy recipient `212000000001`.
- Working database still contains archived demo leftovers from earlier UI trials; they stay out of the default product list, the storefront, and the default media library.
- Playwright now starts its own server on `prisma/test.db` and `storage/media-test`, and does not reuse a working `next dev` process.
- Live hosting still needs a persistent disk or object storage for `storage/media`, plus SQLite file backups. PostgreSQL was not introduced.
- Production design-lab 404 was skipped in the Playwright development run.
- The IDE browser overlay reported a hydration mismatch after that pane injected `data-cursor-ref` attributes. Playwright Chromium captures of the same working store did not show that overlay.

## Commerce

COD cart, durable orders, admin, trust pages remain intact. Backend checkout validation still requires published, orderable, priced commercial rows.
