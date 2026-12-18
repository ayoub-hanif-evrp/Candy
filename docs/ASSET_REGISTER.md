# Asset register — Candy P02

**Rule:** `assets/` is read-only source photography. Runtime derivatives live under `public/images/`. Do not paste `designs/` boards into the site.

Last audited: 2026-12-18 · **27** source images — **22** catalogue + **5** homepage campaign plates.

## Folder inventory

| Source folder | Count | Notes |
|---|---:|---|
| `Aker Fassi scrub/` | 2 | Sealed + open jar |
| `Hair Serum/` | 2 | Bottle + droplets |
| `Mchat hair preparation/` | 2 | Sealed + open |
| `Naffa hair preparation/` | 1 | Sealed only — missing open/contents/detail/contextual |
| `Saharan Tabrima/` | 2 | Sealed + open |
| `Sidr powder/` | 2 | Sealed + open with spoon |
| `White Sqala/` | 2 | Sealed + open |
| `باك الحمام المغربي/` | 2 | Closed group + open box (4 jars) |
| `باك العروس/` | 4 | Closed group, open box, unboxing gesture, editorial |
| `باك تساقط الشعر/` | 3 | Open box, trio/closed-ish, editorial serum |

## Homepage campaign plates (assets/ root)

| Source file | Runtime id | Role on site |
|---|---|---|
| `Homepage hero.png` | `home-hero` | Full-bleed hero plane |
| `Hammam category banner.png` | `category-hammam` | Ritual tile — Hammam |
| `Bridal category banner.png` | `category-bridal` | Ritual tile — Mariée |
| `Hair care category banner.png` | `category-hair` | Ritual tile — Cheveux |
| `unboxing.png` | `unboxing-lifestyle` | `#unboxing` lifestyle poster (woman + bridal open) |

Mapping: `src/fixtures/site-media.ts` → WebP under `public/images/site/`.

## Selected roles (runtime)

Optimized via `npm run assets:optimize` → WebP under `public/images/{products,packs,site}/`.

### Products

| ID | Roles present | Missing roles |
|---|---|---|
| `aker-fassi-scrub` | primary, contents | detail, alternate, contextual |
| `hair-serum` | primary, alternate | contents, detail, contextual |
| `mchat` | primary, contents | detail, alternate, contextual |
| `naffa` | primary | contents, detail, alternate, contextual |
| `saharan-tabrima` | primary, contents | detail, alternate, contextual |
| `sidr` | primary, contents | detail, alternate, contextual |
| `white-sqala` | primary, contents | detail, alternate, contextual |

### Packs

| ID | Roles present | Missing / notes |
|---|---|---|
| `bridal-pack` | closed, open, unboxed, editorial | top view absent; packshots still used in SignatureBoxShowcase |
| `hammam-pack` | closed, open | top/unboxed/editorial absent; burgundy exterior |
| `hair-care-pack` | open, closed, editorial | top absent; public name neutral (not hair-loss claim) |

## Rejected / excluded for homepage

| File | Reason |
|---|---|
| None moved | All catalogue + campaign files kept in `assets/`. No quarantine moves. |
| Older P01 placeholders | CSS `ProductMediaPlaceholder` — no longer used on homepage when media exists |
| `designs/*.jpeg` | Reference-only — never served |

## Packaging observations (founder review)

- Arabic product labels on jars; Latin **candy.** only brand word on packaging.
- Bridal open box matches recipe (5 jars + kessa). Hammam open matches 4 jars. Hair open matches mchat + naffa + serum bottle.
- Spelling on labels appears as **السقلة البيضاء** (confirm vs الصقلة).
- Some pack exteriors show decorative side patterns / multi-face branding beyond the “single branded face” P03 constraint — flag for physical packaging decision.
- No printed weights/capacities observed on selected labels.

## Validation

```bash
npm run assets:optimize
npm run assets:validate
```

Manifest: `src/fixtures/media-manifest.json`.
