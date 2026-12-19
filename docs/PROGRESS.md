# Progress — Candy

Last updated: 2026-12-19 — customer storefront redesign.

## Storefront redesign

- [x] Light design system, typography, spacing
- [x] Header, footer, WhatsApp control
- [x] Homepage hierarchy: hero, coffrets, soins, story, reassurance
- [x] Product and gift-box detail pages with gallery left / information right
- [x] Collection, boutique, cart, checkout restyle
- [x] French and Arabic copy for the new structure

### Verification

| Check | Result |
|-------|--------|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run test:unit` | 14 passed |
| Playwright home/storefront/routing against production `:3000` | 15 passed |
| Playwright design-lab + stepper against development `:3001` | 2 passed, 1 skipped (production lab gate) |
| Playwright catalogue price assertion | fail — fixtures now contain `priceMinor`; test still expects `undefined` |
| `tests/screenshots.spec.ts` | not re-run — still looks for removed `#unboxing` |
| `npm run build` | pass |
| Production `next start` HTML timings | cold `/fr` 731ms then warm home/PDP/pack/collection/cart/checkout ~8–15ms; warm boutique ~40ms |
| Gallery position FR/AR product + pack | desktop `gallery.right < info.left`; mobile `gallery.bottom <= info.top` |
| Add to bag → cart totals | quantity 2, unit 95 DH, subtotal 190 DH |
| Checkout validation | localized field errors shown; order not submitted |
| Missing product slug | HTTP 404 |
| Production design-lab | HTTP 404 |
| Screenshots | `artifacts/redesign/` |

## Remaining notes

- Hammam closed-source PNG and some bridal open originals are missing from `assets/`; public WebP derivatives still render.
- Product photographs are lifestyle plates with zellige backgrounds, not isolated ivory packshots.
- No social profile URLs exist in site config, so the footer does not invent them.
- Catalogue Playwright test still expects omitted fixture prices.
- Lighthouse / real-user LCP, INP, and CLS were not measured. Reported timings are laboratory localhost HTML fetches.

## Commerce

COD cart, durable orders, admin, trust pages remain intact. Backend not rewritten.
