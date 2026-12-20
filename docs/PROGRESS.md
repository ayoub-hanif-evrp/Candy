# Progress — Candy

Last updated: 2026-12-20 — compact product gallery and restored brand icons.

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

### Verification

| Check | Result |
|-------|--------|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run test:unit` | 14 passed |
| Playwright against development `:3000` | 23 passed, 1 skipped |
| Playwright screenshots + stepper | 4 passed |
| `npx next build` | pass |
| Playwright against production `:3001` | 18 passed |
| Missing product / pack slugs | HTTP 404 |
| Production design-lab | HTTP 404 |
| 390×844 Aker Fassi purchase button | fully visible on first screen |
| Gallery position FR/AR product + pack | desktop gallery left, info right |
| Serum PDP at 1366×768 and 1440×900 | photo, thumbnails, price, and add-to-bag visible together |
| Header panier / WhatsApp FAB | woven basket and illustrated girl restored |
| `tests/pdp-premium.spec.ts` against `:3000` | 6 passed |
| Screenshots | `artifacts/pdp-premium/before/` and `artifacts/pdp-premium/after/` |
| Navigation metrics | `artifacts/pdp-premium/nav-metrics.json` |

## Remaining notes

- Naffa still has a single photograph. Hammam has a closed packshot plus the existing riad lifestyle plate.
- No verified ingredient lists, weights, or detailed application protocols were available, so those sections are omitted.
- Route-level `loading.tsx` on product/pack slug segments still turns `notFound()` into HTTP 200, so those files remain omitted.
- Local `.env` uses `CANDY_ORDER_MODE=test`; seed writes placeholder MAD prices only in test mode.

## Commerce

COD cart, durable orders, admin, trust pages remain intact. Backend checkout validation still requires published, orderable, priced commercial rows.
