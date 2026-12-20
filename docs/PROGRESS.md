# Progress — Candy

Last updated: 2026-12-20 — Prompt 08 admin dashboard and database catalogue.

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
- Local `.env` uses `CANDY_ORDER_MODE=test`.
- Working database still contains archived demo leftovers from earlier UI trials; they stay out of the default product list, the storefront, and the default media library.
- Playwright now starts its own server on `prisma/test.db` and `storage/media-test`, and does not reuse a working `next dev` process.
- Live hosting still needs a persistent disk or object storage for `storage/media`, plus SQLite file backups. PostgreSQL was not introduced.
- Production design-lab 404 was skipped in the Playwright development run.
- The IDE browser overlay reported a hydration mismatch after that pane injected `data-cursor-ref` attributes. Playwright Chromium captures of the same working store did not show that overlay.

## Commerce

COD cart, durable orders, admin, trust pages remain intact. Backend checkout validation still requires published, orderable, priced commercial rows.
