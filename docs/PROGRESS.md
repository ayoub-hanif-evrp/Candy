# Progress — Candy

Last updated: 2026-12-19 — compact collection hero with styled copy.

## Collection hero

- [x] Split hero: styled copy panel on the left, category photo on the right
- [x] Landscape plates keep a 16:9 photo pane so the banner stays compact
- [x] Arabic copy stays on the photo’s empty left side, with RTL text inside the panel

### Verification

| Check | Result |
|-------|--------|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| Browser `/fr/collections/cheveux`, `/hammam`, `/mariee`, `/ar/collections/cheveux`, mobile `/fr/collections/cheveux` | compact split hero, copy readable |



## Perf + visual rebuild (this pass)

### Phase 1 — performance

- [x] Baseline on `npm run build` + `npm run start` (not `dev`)
- [x] Route `loading.tsx` skeletons (locale, boutique, coffrets, product/pack detail)
- [x] `next/image` WebP-first (AVIF removed from preferred formats)
- [x] Large tiles use full WebP sources (not 480px thumbs)
- [x] Asset scripts: `Naff9a hair preparation` path fixed
- [x] ProductCard prices from commercial DB overlay (admin edits match PDP)
- [x] Cart `getServerSnapshot` stable (no per-call `emptyCart()`)
- [x] `lucide-react` added (per-icon imports)

**Prod warm TTFB-ish (localhost `start`, after rebuild):** home ~250–450ms, product ~180–260ms, bag ~100–180ms. Boutique slower (~400–670ms) due to commercial map + grid. Dev-mode on-demand compile was the main “slow click” feel earlier.

### Phase 2 — visual identity

- [x] Real logo: `assets/logo.jpeg` → `public/brand/logo.webp` (+ png/sm); `BrandLogo` in header/footer/hero
- [x] Lucide icons: menu, close, bag, WhatsApp, trust strip
- [x] Full-bleed hero (photographic plane + left copy field; mobile object-position + gradient tuned)
- [x] Quieter product cards (portrait photo, less chrome); asymmetric collection grid
- [x] 3D remains **out of scope** (roadmap only after perf validation)

### Verification

| Check | Result |
|-------|--------|
| `npm run typecheck` | pass |
| `npm run lint` | pass (warning-free after cart fix) |
| `npm run build` | pass |
| `npm run start` routes FR/AR/boutique/PDP/panier/contact | **200** |
| Boutique HTML shows MAD prices (e.g. 95 DH … 529 DH) | yes |
| Logo `/brand/logo.webp` in HTML | yes |
| Browser screenshot artifact | `artifacts/verify-home-fr.png` (mobile viewport capture) |
| Playwright E2E | not run |

Preview: `npm run build && npm run start` → http://localhost:3000/fr

## Prompt 05–06 commerce

COD cart, durable orders, admin, trust pages remain intact. Backend not rewritten.

## 3D roadmap (deferred)

Optional isolated experience later: lazy-loaded, static photo fallback, never on critical path. **Not implemented.**
