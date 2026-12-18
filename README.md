# candy. — beauty e-commerce (Prompt 01 foundation)

Contemporary Moroccan beauty brand preview: editorial homepage, design lab, and real-time 3D box spike. French (`/fr`) and Arabic (`/ar`) with RTL. **No real checkout, payments, or order capture in this phase.**

## Prerequisites

- **Node.js 24.x or current LTS** (Next.js 16 requires a supported modern Node; verify with `node -v`).
- **npm** (default package manager for this repo).
- **Playwright browsers** (only when running tests): `npx playwright install chromium`

Resolved dependency versions are pinned in `package.json` (e.g. Next `^16.5.2`, React `^19.2.3`, Tailwind `^4.1.18`, `three` `^0.182.0`, `@react-three/fiber` `^9.4.2`).

## Commands

```bash
npm install
npm run dev          # http://localhost:3000 → redirects to /fr
npm run build
npm run start
npm run lint
npm run typecheck
npm test             # Playwright (requires tests/ + config — see below)
npm run test:ui
npm run test:headed
npm run screenshots  # playwright test tests/screenshots.spec.ts --project=chromium
```

## Routes

| Path | Purpose |
|------|---------|
| `/` | Redirects to `/fr` |
| `/fr`, `/ar` | Editorial homepage preview (`HomePreview`) |
| `/fr/design-lab`, `/ar/design-lab` | Dev-only component/token gallery (`isDevLabEnabled`) |
| `/fr/scene-lab`, `/ar/scene-lab` | Dev-only 3D box experience; `?fallback=1` forces static poster |

Dev lab routes return **404 in production** unless `CANDY_ENABLE_DEV_LABS=1` (intended for local Playwright against `next start`).

## Preview limitations (P02)

- Catalogue is **fixture-only**: 7 products + 3 packs (`src/fixtures/catalogue.ts`). **No invented prices** until founder-verified.
- Photography comes from project-root `assets/` (read-only), optimized to `public/images/`.
- Nav links are in-page anchors (`#packs`, `#products`, etc.); no PDP, cart, or checkout routes yet.
- Trust strip states COD and guest checkout as **intent copy** — not live commerce.
- Homepage unboxing section is a **static poster shell** for P03; WebGL remains on **scene-lab** only.

```bash
npm run assets:optimize   # rebuild WebP derivatives from assets/
npm run assets:validate   # folder + recipe sanity checks
```

## Design references

Founder JPEGs live in `designs/` (read-only, not served). See `docs/REFERENCE_MAP.md` and `docs/DECISIONS.md`.

## Screenshots and tests

**Status: pending verification.** `package.json` defines Playwright scripts, but a root `playwright.config.ts` and `tests/` specs are not yet present in the repo snapshot used for P01 docs. When added:

1. `npm run dev` or `npm run build && npm run start`
2. `npm test` or `npm run screenshots`
3. Store artifacts under a documented output path (e.g. `tests/screenshots/` or Playwright `test-results/`) and update `docs/PROGRESS.md`.

Optional a11y: `@axe-core/playwright` is installed for future specs.

## Documentation map

| Doc | Contents |
|-----|----------|
| `docs/PRODUCT_REQUIREMENTS.md` | Business scope and six-prompt roadmap |
| `docs/DESIGN_SYSTEM.md` | Tokens, typography, components |
| `docs/ARCHITECTURE.md` | App structure, fixtures, 3D boundaries |
| `docs/DECISIONS.md` | Palette, conflicts, provisional choices |
| `docs/PROGRESS.md` | P01 checklist |
| `docs/REFERENCE_MAP.md` | All 18 design JPEGs |
| `docs/ASSET_REGISTER.md` | Media inventory |
| `docs/THREE_D_DIRECTION.md` | P01 spike art direction |
| `docs/3D_ASSET_BRIEF.md` | Blender / GLB contract |
| `AGENTS.md` | Agent operating notes |
| `.cursor/rules/*.mdc` | Scoped Cursor rules |

## Prompt source

`prompts/01-candy-visual-foundation.md` — do not implement Prompts 02–06 in this foundation pass.