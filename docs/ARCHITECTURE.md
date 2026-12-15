# Architecture — Candy (P01)

## High-level

```
src/
  app/                    # Next.js App Router
    layout.tsx            # Root shell (minimal)
    page.tsx              # → redirect /fr
    [locale]/
      layout.tsx          # Fonts, i18n provider, header/footer
      page.tsx            # Home → HomePreview
      (dev)/
        design-lab/
        scene-lab/
  components/
    brand/                # Wordmark, BrandEmblem
    ui/                   # Tokens-based primitives
    storefront/           # Home sections, cards, chrome
    motion/               # FadeIn
    three/                # WebGL island (client only)
  config/                 # site, locales, three-scene manifest
  fixtures/               # Static catalogue data
  i18n/                   # next-intl routing, request, navigation
  lib/                    # catalogue adapter, money, cn, dev-routes
  styles/globals.css      # Tailwind @theme tokens
messages/fr.json, ar.json
public/models/            # Served static assets (poster SVG)
designs/                  # Reference JPEGs — NOT in public/
```

## Server vs client

| Layer | Pattern |
|-------|---------|
| Pages | Server Components by default (`setRequestLocale`, `getTranslations`) |
| `SiteHeader` | Client — menu, locale toggle |
| `HomePreview` | Server — composes storefront |
| Three.js | Client only; `dynamic(..., { ssr: false })` in `BoxExperience` and `BoxExperienceLoader` |
| Scene lab page | Server shell wraps `BoxExperienceLoader` |

**Rule:** Never import `three` or `@react-three/*` from shared server entry points (home layout, `HomePreview`).

## Internationalization

- `next-intl` middleware (`src/middleware.ts`) + `routing` (`locales: fr, ar`, `localePrefix: always`).
- Plugin: `next.config.ts` → `./src/i18n/request.ts`.
- Navigation: `src/i18n/navigation.ts` (`Link`, `usePathname`) preserves locale on internal routes.
- Money: `formatMad(minorUnits, locale)` with `fr-MA` / `ar-MA` grouping.

## Fixture adapter pattern

```
components → getCatalogue() → CatalogueAdapter → fixtures/catalogue.ts
```

`CatalogueAdapter` (`src/lib/catalogue.ts`) exposes:

- `listBoxes()`, `listProducts()`, `listCollections()`, `getProduct(id)`
- `localize({ fr, ar }, locale)`

Swap implementation later (API/CMS) without changing card components. Types live in `fixtures/catalogue.ts`:

- `priceMinor` / `fromPriceMinor`: integer centimes
- `availability`: `preview` | `unverified`

## Dev route gating

`isDevLabEnabled()`:

- `true` when `NODE_ENV !== 'production'`
- In production, only if `CANDY_ENABLE_DEV_LABS=1`

Design lab and scene lab call `notFound()` when disabled.

## 3D module boundary

| File | Responsibility |
|------|----------------|
| `config/three-scene.ts` | Node names, hinge, cameras, GLB contract, poster path |
| `CandyBoxModel.tsx` | Procedural meshes (P01 spike) |
| `BoxSceneCanvas.tsx` | R3F Canvas, lights, Environment |
| `BoxExperience.tsx` | State machine, controls, reduced motion |
| `SceneShell.tsx` | WebGL detect, error boundary, `?fallback=1` / forceFallback |
| `SceneFallback.tsx` | Static SVG poster |

Target GLB path (future): `/models/candy-hammam-box.glb` — same node names as manifest.

## Asset boundaries

- **Reference:** `designs/*` — documentation and human inspection only.
- **Public:** `public/models/candy-box-poster.svg` — fallback image.
- **Not yet present:** `public/brand/`, product photography, textures, GLB.

`next.config.ts` notes `designs/` and `prompts/` are kept out of the app bundle (not imported as modules).

## Config and quality scripts

- TypeScript strict, path alias `@/*` → `src/*`
- ESLint: `eslint .` (flat config `eslint.config.mjs`)
- No database, API routes, or auth in P01

## Testing (planned)

Playwright scripts in `package.json`; spec files and config to live at repo root (`tests/`, `playwright.config.ts`) — see `docs/PROGRESS.md`.