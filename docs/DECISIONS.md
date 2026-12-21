# Design & technical decisions — Candy

Record of provisional choices. Founder review may override; update this file when direction changes.

## Reference inspection

- All **18 JPEGs** in `designs/` were visually inspected during P01.
- P02 inventoried **22** catalogue photographs (10 folders) plus **5** homepage campaign plates at `assets/` root (Dec 2026).

## Selected creative direction

| Area | Decision |
|------|----------|
| **Palette** | Light boutique refresh — canvas `#FFFDF9`, ivory `#FAF6EF`, sand `#F4E9DB`, brand `#761C38`, brand-deep `#581329`, espresso `#2F201E`, muted `#685752`, border `#E7DED4`, gold `#B18A52` |
| **Home IA** | Photographic hero → Nos coffrets → Nos soins → brand story → compact reassurance → footer. Duplicate ritual/unboxing/FAQ homepage blocks removed |
| **Home layout** | Full-bleed campaign photograph with HTML copy on the empty left wall; gift boxes and products lead the shop |
| **Primary mark** | Official logo asset; header uses extracted wordmark `/brand/wordmark.webp` so the mark appears once |
| **Secondary mark** | Full emblem+wordmark in the footer |
| **Typography** | Cormorant Garamond, Inter, Cairo |
| **Hero image** | Lifestyle plate `Candy Hammam Gift Set in Sunlit Riad.png` → `/images/site/category-hammam.webp` |
| **PDP layout** | Shared detail layout; desktop gallery physically left, purchase information right, including Arabic pages |
| **PDP gallery size** | Compact photograph, slightly smaller than the info column, so a standard desktop window shows the photo, thumbnails, and purchase controls together; full photo remains uncropped |
| **Storefront icons** | Header panier uses the woven basket mark; WhatsApp uses the illustrated girl FAB |
| **Category tiles** | Matched banners: Hammam / Bridal / Hair care → `/images/site/category-*.webp` |
| **Unboxing slot** | `#unboxing` — lifestyle photography only (`UnboxingEditorial`); no WebGL |
| **No 3D** | Three.js / R3F / orbit viewers removed (2026-12-18); photography + static media only |
| **P04 routes** | `/boutique`, `/coffrets`, `/coffrets/[slug]`, `/produits/[slug]`, `/collections/[slug]` |
| **P05/P06 commerce** | Guest COD cart `/panier`; Prisma/SQLite; Auth.js admin; order mode gated |
| **P09 WhatsApp** | Basket opens a prefilled WhatsApp message. Visitors never create database orders. Only the family records an agreed sale. |
| **Inventory** | Historical stock tables remain read-only. Active quotes, sales and transitions ignore quantities on hand. |
| **Prices** | DB commercial overlay only on the storefront; fixtures omit `priceMinor`; test seed prices only when `CANDY_ORDER_MODE=test` |
| **Catalogue** | Runtime catalogue is database-driven after import; fixtures remain migration/test input only |
| **Admin** | Six destinations: dashboard, orders, deliveries, products, packs, categories. Boutique and settings stay on protected direct routes. |
| **Visitors** | Anonymous daily unique storefront browsers, Casablanca days. No names, phones, carts, or IP addresses. |
| **Media** | Bundled photographs stay readable; new uploads live in `storage/media` outside the build |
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
