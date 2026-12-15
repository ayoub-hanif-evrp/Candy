# Progress — Candy Prompt 01

Last updated: 2026-12-15 after implementation + Playwright + visual QA.

**P02 not started.**

## Completed

- [x] Reference folder `designs/` discovered; all 18 JPEGs visually inspected
- [x] Next.js 16.5.2 App Router + React 19 + TypeScript + Tailwind CSS 4 + npm lockfile
- [x] `next-intl` fr/ar; `/` → `/fr`; `lang`/`dir`; Cairo for Arabic
- [x] Design tokens (Board 5 palette) in `src/styles/globals.css`
- [x] Fonts: Cormorant Garamond, Inter, Cairo via `next/font`
- [x] UI + brand + storefront components; editorial home preview
- [x] Fixture catalogue + narrow `CatalogueAdapter` (centimes MAD)
- [x] Dev design lab `/fr|ar/design-lab` (gated)
- [x] Real-time 3D scene lab `/fr|ar/scene-lab` — hinged procedural carton, DOM controls, `?fallback=1`
- [x] Docs: README, PRODUCT_REQUIREMENTS, DESIGN_SYSTEM, ARCHITECTURE, DECISIONS, REFERENCE_MAP, ASSET_REGISTER, THREE_D_DIRECTION, 3D_ASSET_BRIEF, PROGRESS
- [x] `AGENTS.md` + `.cursor/rules/*`
- [x] Playwright suite + candidate screenshots in `artifacts/p01/`

## Verification results (2026-12-15)

| Command | Result |
|---------|--------|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run build` | pass (Next 16.5.2) |
| `npx playwright test --project=chromium` | **17 passed, 1 skipped** (production lab 404 harness optional) |

## Screenshot evidence

Under `artifacts/p01/`:

- `home-fr-desktop-1440.png`, `home-fr-tablet-768.png`, `home-fr-mobile-390.png`, `home-fr-mobile-320.png`
- `home-ar-desktop-1440.png`, `home-ar-mobile-390.png`
- `design-lab-fr-desktop.png`, `design-lab-fr-mobile.png`
- `scene-lab-closed-desktop.png`, `scene-lab-open-desktop.png`
- `scene-lab-closed-mobile.png`, `scene-lab-open-mobile.png`
- `scene-lab-fallback.png`
- Browser QA copies: `browser-scene-lab-closed-desktop.png`, `browser-scene-lab-open-desktop.png`

## Visual inspection notes

- Home matches provisional Board 5 + editorial split (refs 13/14): ivory canvas, berry masthead, COD strip, bilingual lockup, no fake ratings.
- Placeholders are explicit temporary media (open-box CSS composition), not cropped UI boards.
- 3D lab: real WebGL canvas; closed → opening → open via DOM; contents visible when open; fallback poster works with `?fallback=1`.
- Residual: procedural spike is not production packaging fidelity (P03); hero media awaits approved photography; camera/materials still engineering-grade.

## Not started

- [ ] **Prompt 02** — full flagship homepage
- [ ] Prompts 03–06
- [ ] Production GLB
- [ ] Real product imagery

## Suggested checkpoint commit

```
chore(p01): candy visual foundation, design lab, and 3D scene spike
```
