# Reference map — `designs/` (18 images)

**Rule:** Reference JPEGs are for art direction and documentation. Do not paste full boards into the live UI. Map sections to cues, not pixel-perfect copy.

## Index

| File | Role | Visual cues | Inconsistencies / notes | Priority |
|------|------|-------------|-------------------------|----------|
| `designs/Gemini_Generated_Image.jpeg` | Board 1 — creative directions | Multiple concept lanes including editorial ivory/burgundy and alternate “playground” neon | Neon lane **rejected** for MVP | Medium (direction only) |
| `designs/Gemini_Generated_Image (1).jpeg` | Packaging universe — muted | Earthy kraft, soft patterns, restrained typography | Cooler than pink-kraft unboxing refs | High (packaging tone) |
| `designs/Gemini_Generated_Image (2).jpeg` | Beauty boxes — unboxing | Soft pink + kraft mailer, open lid, ritual products | More saturated than (1)(7) | High (3D + box styling) |
| `designs/Gemini_Generated_Image (3).jpeg` | Digital brand experience | Storefront sections, **fake ratings/reviews/stats** | **Do not copy claims or star UI** | Medium (layout ideas only) |
| `designs/Gemini_Generated_Image (4).jpeg` | Campaign storytelling | Lifestyle, narrative panels, warm light | Not a page template | Low (future campaigns) |
| `designs/Gemini_Generated_Image (5).jpeg` | Board 5 — **Visual Brand Guidelines** | Berry, rose, blush, canvas, espresso, sand, gold swatches | **PRIMARY palette source** | **Critical** |
| `designs/Gemini_Generated_Image (6).jpeg` | Boxes — terracotta variant | Terracotta/sand unboxing, warm clay tones | Conflicts with berry-primary web tokens; use as accent | Medium |
| `designs/Gemini_Generated_Image (7).jpeg` | Packaging — earthy gold | Gold print, botanical, luxury kraft | Ornate vs subdued P01 3D choice | Medium |
| `designs/Gemini_Generated_Image (8).jpeg` | Board 2 — final brand identity (alt) | Alternate palette / lockups vs Board 5 | **Conflicts with Board 5** — secondary reference | Medium |
| `designs/Gemini_Generated_Image (9).jpeg` | Packaging — ornate patterns | Dense decorative borders | Too heavy for default web chrome | Low |
| `designs/Gemini_Generated_Image (10).jpeg` | Hammam — burgundy boxes | Deep burgundy boxes, hammam ritual set | Aligns with berry brand; good PDP mood | High (hammam SKU) |
| `designs/Gemini_Generated_Image (11).jpeg` | Elaborate emblem illustration | Floral, detailed Moroccan figure in arch | **Not** default emblem — editorial only | Low–medium |
| `designs/Gemini_Generated_Image (12).jpeg` | Simpler emblem | Circular/arched mark, line figure + bottle | **Preferred** basis for `BrandEmblem` | High |
| `designs/Gemini_Generated_Image (13).jpeg` | Desktop homepage — editorial | Split hero: copy left, product imagery right, refined masthead | Source for `EditorialSplit` home hero | **Critical** |
| `designs/Gemini_Generated_Image (14).jpeg` | Mobile homepage | Stacked hero, compact nav, touch-friendly CTAs | Source for mobile breakpoints | **Critical** |
| `designs/Gemini_Generated_Image (15).jpeg` | Collections / boxes listing | Grid of box cards, “from” pricing | Future P04; P01 uses 4-up grid sample | High |
| `designs/Gemini_Generated_Image (16).jpeg` | PDP — hammam | Product detail, ingredients area, gallery | Future P04 PDP | High |
| `designs/Gemini_Generated_Image (17).jpeg` | COD checkout | Guest form, COD emphasis, order summary | Future P05; **no implementation in P01** | High (later) |

## Home preview section → reference

| `HomePreview` section | Primary refs / photos | Implementation |
|------------------------|--------------|----------------|
| Announcement bar (COD) | (17), (3) intent only | `SiteHeader` berry bar — i18n copy only |
| Masthead + nav | (13)(14) | `Wordmark`, sticky header; Coffrets / Hammam / Corps / Cheveux |
| Hero editorial split | (13)(14) + bridal closed photo | `HeroEditorial` + real `ProductImage` |
| Trust strip | (3)(17) — wording only | COD / Casablanca contact / guest — no fake proof |
| Collections grid | (15) adapted to **3** packs | `CollectionGrid` — Hammam / Mariée / Cheveux |
| Signature packs | Bridal/hammam/hair `assets/` | `SignatureBoxShowcase` with exact recipes |
| Unboxing slot | Bridal open photo | `UnboxingEditorial` (photography only) |
| Individual products | Product folders in `assets/` | `ProductSelection` — 7 SKUs, Sidr standalone |
| Brand + FAQ | Emblem (12); COD intent | `BrandStory`, `HomeFaq` |

## Packaging reference (photography)

| Element | Refs | Notes |
|---------|------|-------|
| Kraft hinged mailer | (2)(1)(10) | Visual reference for pack photography |
| Contents | (2)(10) | Jars, products, glove |
| Lighting / canvas BG | (5) canvas, (13) warmth | Canvas `#F8F3E9` |