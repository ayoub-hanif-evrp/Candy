# Design & technical decisions — Candy

Record of provisional choices. Founder review may override; update this file when direction changes.

## Reference inspection

- All **18 JPEGs** in `designs/` were visually inspected during P01.
- P02 inventoried **22** catalogue photographs (10 folders) plus **5** homepage campaign plates at `assets/` root (Dec 2026).

## Selected creative direction

| Area | Decision |
|------|----------|
| **Palette** | Board 5 — berry `#781D38`, rose `#D58FA3`, blush `#F5D6DD`, canvas `#F8F3E9`, espresso `#35242A`, sand `#D8B89A`, antique-gold `#C9AA70` |
| **Home IA (post SudBio study)** | Immersive hero plane → quiet trust → large ritual category tiles → 3-step parcours → packs → unboxing slot → products by gamme (corps/cheveux) → story → FAQ. Inspired by SudBio/Aesop/BYOMA organization; **no** fake reviews, ISO badges, or invented prices |
| **Home layout** | Editorial split hero (refs 13/14) + pack-led commercial sections; real photography |
| **Primary mark** | Provisional serif lowercase **`candy.`** (`Wordmark`) — not traced logo |
| **Secondary mark** | Simplified SVG `BrandEmblem` (ref 12), not elaborate (11) |
| **Typography** | Cormorant Garamond, Inter, Cairo |
| **Hero image** | Campaign plate `Homepage hero.png` → `/images/site/home-hero.webp` (bridal composition) |
| **Category tiles** | Matched banners: Hammam / Bridal / Hair care → `/images/site/category-*.webp` |
| **Unboxing slot** | `#unboxing` — lifestyle photography only (`UnboxingEditorial`); no WebGL |
| **No 3D** | Three.js / R3F / orbit viewers removed (2026-12-18); photography + static media only |
| **P04 routes** | `/boutique`, `/coffrets`, `/coffrets/[slug]`, `/produits/[slug]`, `/collections/[slug]` |
| **P05/P06 commerce** | Guest COD cart `/panier` + `/commande`; Prisma/SQLite; Auth.js admin; order mode gated |
| **Inventory** | Pending does not reserve; confirm reserves atomically; dispatch consumes; inspection restock |
| **Prices** | DB commercial overlay; no invented live MAD; test seed prices only when `CANDY_ORDER_MODE=test` |
| **Catalogue** | 7 products + 3 packs per Prompt 02 §5.2; no fragrance; no invented prices |
| **Hair pack public name** | `Coffret Rituel cheveux` / `باك العناية بالشعر` (neutral) — internal folder remains `باك تساقط الشعر` |
| **Sqala spelling** | Catalogue uses **السقلة البيضاء** pending founder confirmation vs الصقلة |

## Rejected or deferred

| Item | Reason |
|------|--------|
| P01 musk / Sahara / fragrance collection tiles | Outside authoritative catalogue |
| Invented MAD prices | Commercial data unconfirmed — omit Price |
| Neon “Sensory Playground” | Off-brand |
| Fake ratings / countdowns | Business rule |
| ® trademark | Clearance pending |
| Hero / product WebGL | Rejected — photography only |
| Hair-loss treatment claims | Do not use folder claim in public copy |

## Technical version choices

| Package | Choice | Notes |
|---------|--------|-------|
| Next.js | 16.x App Router | `next-intl` plugin |
| React | 19.x | |
| Tailwind | 4.x | `@theme` tokens |
| Images | `next/image` + local WebP | `scripts/optimize-assets.mjs` |
| Prisma | 6.x + SQLite local | Postgres-ready for production later |
| Auth | Auth.js v5 credentials / JWT | owner + operator roles |
| Validation | Zod | Shared quote/submit contracts |

## Approvals pending

| Item | Status |
|------|--------|
| Final logo SVG | Pending |
| Verified prices / availability | Pending — omitted on site |
| Physical box measurements | Pending |
| Single-face packaging vs patterned photo sides | Pending |
| Arabic sqala spelling | Pending confirmation |
| Hair pack final public Arabic name | Pending |
| Trademark / domain | Pending |

## Conflict log

| Conflict | Resolution |
|----------|------------|
| Earthy gold packaging vs pink kraft unboxing | Web uses Board 5; photos keep their natural kraft/cream/olive |
| Board 5 vs Board 8 palettes | Board 5 authoritative |
| Photo pack sides show extra decoration | Flag for P03 — model single branded face |
| Internal hair folder name vs public marketing | Neutral public title until claim substantiated |
