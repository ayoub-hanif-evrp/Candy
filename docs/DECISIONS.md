# Design & technical decisions — Candy P01

Record of provisional choices. Founder review may override; update this file when direction changes.

## Reference inspection

- All **18 JPEGs** in `designs/` were visually inspected during P01 implementation (Gemini_Generated_Image.jpeg through `(17).jpeg`).
- References remain **read-only**; not exported to `public/` or used as full-page site artwork.

## Selected creative direction

| Area | Decision |
|------|----------|
| **Palette** | Board 5 Visual Brand Guidelines — berry `#781D38`, rose `#D58FA3`, blush `#F5D6DD`, canvas `#F8F3E9`, espresso `#35242A`, sand `#D8B89A`, antique-gold `#C9AA70` (implemented in `globals.css`) |
| **Home layout** | Editorial split hero + sections from homepage refs **(13)** desktop, **(14)** mobile — implemented via `EditorialSplit` + `HomePreview` |
| **Primary mark** | Provisional serif lowercase **`candy.`** with terminal period (`Wordmark`, Cormorant Garamond) — **not** a traced vector logo |
| **Secondary mark** | Simplified geometric SVG `BrandEmblem` inspired by **(12)**, not elaborate illustration **(11)** |
| **Typography** | Cormorant Garamond (display), Inter (UI), Cairo (Arabic) |
| **Packaging (3D spike)** | Subdued **kraft + berry brand print** — resolves conflict between earthy boards (1)(7) and colorful unboxing (2)(6) |

## Rejected or deferred

| Item | Reason |
|------|--------|
| “Sensory Playground” neon direction | Board 1 alternate; off-brand for warm editorial MVP |
| Fake ratings, review counts, delivery SLAs from **(3)** mockups | Business rule — do not copy generated social proof |
| Registered trademark **®** | Clearance not established |
| Elaborate floral emblem **(11)** as default UI chrome | Too heavy for small UI; reserve for future editorial |
| Board 8 as primary palette | Conflicts with Board 5; documented as alternate identity only |
| Production GLB / Blender deliverable | P03; P01 uses procedural geometry per manifest |

## Technical version choices

| Package | Choice | Notes |
|---------|--------|-------|
| Next.js | 16.x App Router | `next-intl` plugin on `next.config.ts` |
| React | 19.x | Matches Fiber v9 peer range |
| Tailwind | 4.x | `@import "tailwindcss"` + `@theme` |
| R3F | v9 + drei v10 | Isolated dynamic imports |
| Node | 24+ or current LTS | Documented in README; no `engines` field in `package.json` yet |

## Fixture data

- Prices stored as **integer minor units (centimes MAD)** — e.g. `14900` → 149 DH.
- All catalogue entries labeled **preview** or **unverified** in fixtures and UI copy.

## Approvals pending

| Item | Status |
|------|--------|
| Final logo SVG / print files | **Pending** — typography placeholder only |
| Approved product photography | **Pending** — `ProductMediaPlaceholder` in use |
| Trademark / domain | **Pending** |
| Real inventory & price list | **Pending** — fixtures only |
| Playwright screenshot baseline | **Pending** — harness not verified in repo |
| Packaging print for physical boxes | **Pending** — 3D uses approximate kraft/berry materials |

## Conflict log (references)

| Conflict | Resolution |
|----------|------------|
| Serif `candy.` vs rounded sans (Board 1 / some boards) | Serif lowercase + period for web masthead |
| Earthy gold packaging vs pink kraft unboxing | Kraft + berry for code and 3D; terracotta retained as collection accent token |
| Board 5 vs Board 8 palettes | Board 5 authoritative for CSS tokens |