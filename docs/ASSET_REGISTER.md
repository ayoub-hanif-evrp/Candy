# Asset register — Candy P01

Status legend: **reference-only** | **prototype** | **approved** | **missing**

## Reference inputs (do not ship as product media)

| Asset | Path | Status | Usage | Replacement |
|-------|------|--------|-------|-------------|
| Design board JPEGs (×18) | `designs/Gemini_Generated_Image*.jpeg` | reference-only | Art direction, `REFERENCE_MAP.md` | N/A — keep archived |
| Prompt spec | `prompts/01-candy-visual-foundation.md` | reference-only | Scope | Later prompt files |

## Brand — provisional (in repo)

| Asset | Path | Status | Usage | Replacement |
|-------|------|--------|-------|-------------|
| Typographic wordmark | `src/components/brand/Wordmark.tsx` | prototype | Header, footer, poster text | Licensed logo SVG in `public/brand/` |
| Geometric emblem SVG | `src/components/brand/BrandEmblem.tsx` | prototype | Design lab, optional decor | Final emblem from brand designer (ref 12) |
| 3D fallback poster | `public/models/candy-box-poster.svg` | prototype | WebGL/static fallback | Optional render still from production GLB |

## Runtime media — placeholders

| Asset | Path | Status | Usage | Replacement |
|-------|------|--------|-------|-------------|
| Product/collection imagery | `src/components/storefront/ProductMediaPlaceholder.tsx` | prototype | All cards + hero media | `public/images/products/*`, `public/images/collections/*` |
| `imageKey` slots in fixtures | `src/fixtures/catalogue.ts` | missing files | Keys: `box-hammam`, `col-hammam`, etc. | Photography per SKU |

## 3D — spike vs production

| Asset | Path | Status | Usage | Replacement |
|-------|------|--------|-------|-------------|
| Procedural box scene | `src/components/three/CandyBoxModel.tsx` | prototype | Scene lab | `public/models/candy-hammam-box.glb` |
| Scene contract | `src/config/three-scene.ts` | approved (engineering) | Node names, hinge, cameras | Update when GLB lands |
| Textures | — | missing | PBR labels, kraft normal maps | `public/textures/` per `3D_ASSET_BRIEF.md` |
| HDR / environment | drei `Environment preset="apartment"` | prototype | Scene lab lighting | Optional custom HDR |

## Fonts

| Family | Source | Status | Notes |
|--------|--------|--------|-------|
| Cormorant Garamond | Google via `next/font` | approved (license: OFL via Google) | Display — not the logo |
| Inter | Google via `next/font` | approved | UI |
| Cairo | Google via `next/font` | approved | Arabic |

## Expected public tree (future)

```text
public/
  brand/          # final SVG wordmark, emblem, favicon
  images/         # product + lifestyle photography
  models/         # .glb + poster
  textures/       # PBR maps for box
```

## Rights

- Reference JPEGs: founder-supplied generations — **reference-only**, not proof of commercial photo rights.
- Do not hotlink external stock or run unapproved image APIs in the storefront.
- Replace prototypes before marketing launch.