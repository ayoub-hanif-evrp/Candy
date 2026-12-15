# Design system — Candy (P01)

Source of truth: `src/styles/globals.css` (`@theme`) + Tailwind CSS 4 utility classes.

## Color tokens

| Token | Hex | Role |
|-------|-----|------|
| `canvas` | `#F8F3E9` | Page background |
| `surface` | `#FFFDF8` | Cards, buttons on brand |
| `brand` | `#781D38` | Primary berry |
| `brand-deep` | `#68132C` | Hover / emphasis |
| `rose` | `#D58FA3` | Secondary accent |
| `blush` | `#F5D6DD` | Soft fills |
| `antique-gold` | `#C9AA70` | Emblem accents |
| `espresso` | `#35242A` | Body text |
| `sand` | `#D8B89A` | Warm neutral |
| `terracotta` | `#C05335` | Collection accent (Sahara) |
| `sage` | `#6B7B61` | Collection accent (Hair) |
| `muted` | `#6B565C` | Secondary text |
| `border` | `#E8D9C8` | Hairlines |
| `focus` | `#781D38` | Focus ring |
| `success` / `error` | `#3D6B4F` / `#9B2C2C` | Reserved for forms (P05+) |

**Primary palette authority:** Board 5 (`designs/Gemini_Generated_Image (5).jpeg`). See `docs/DECISIONS.md` for conflicts with Board 8.

## Typography

| Role | Family | Implementation |
|------|--------|----------------|
| Display | Cormorant Garamond | `next/font` → `--font-cormorant`, utility `.font-display` |
| UI | Inter | `--font-inter`, default `body` |
| Arabic | Cairo | `--font-cairo`, `[lang="ar"]` / `[dir="rtl"]` body |

**Wordmark:** `Wordmark` — lowercase `candy.` with terminal period (not logo SVG).

**Fluid hero:** `.display-fluid` — `clamp(2.25rem, 1.4rem + 3.5vw, 4.5rem)`.

## Layout

| Utility | Behavior |
|---------|----------|
| `.candy-gutter` | `padding-inline: clamp(1rem, 4vw, 5rem)` |
| `.candy-shell` / `Container` | Max width `88rem`, centered, gutter |
| `.ambient-canvas` | Hero background gradients (blush/sand) |
| `.hairline` | 1px `border` token |

### Breakpoints (`@theme`)

`sm` 40rem · `md` 48rem · `lg` 64rem · `xl` 80rem · `2xl` 90rem

Common patterns: mobile stacked grid → `sm:grid-cols-2` → `lg:grid-cols-4` (collections).

## RTL

- Document `dir` from `getDirection(locale)` in `src/config/locales.ts`.
- Prefer **logical** properties: `padding-inline`, `margin-inline`, `start`/`end` (see skip link in layout).
- Arabic display headings reset negative letter-spacing in `.display-fluid`.

## Accessibility

- Global `:focus-visible` outline (2px brand, 3px offset).
- Skip link to `#main` in locale layout.
- `prefers-reduced-motion`: disables smooth scroll and crushes animation/transition duration globally; 3D respects `reducedMotion` in `BoxExperience`.
- Buttons: `min-h-11`, `aria-busy` when loading.
- Placeholders use `role="img"` + `aria-label`.

## Image / media ratios

| Component | Aspect |
|-----------|--------|
| `ProductMediaPlaceholder` `square` | 1:1 |
| `portrait` | 4:5 |
| `wide` | 16:10 (hero, featured) |
| `SceneShell` default | 16:10 |
| Design lab token swatch | 4:3 |

Future PDP imagery should align with ref (16) — product gallery ~square + detail crops.

## Component APIs (P01)

### Brand

- `Wordmark({ className?, tone?: brand|inverse|espresso, size?: sm|md|lg, as? })`
- `BrandEmblem({ className?, title? })` — inline SVG, geometric secondary mark

### UI primitives

- `Button({ variant?: primary|secondary|text|icon, loading?, ...button })`
- `IconButton` — icon variant wrapper
- `Container({ className?, children })`
- `SectionHeading({ title, description?, eyebrow?, action? })`
- `Price({ minorUnits, locale, prefix?, size?: sm|md|lg })`
- `TextInput`, `Select`, `EmptyState`, `QuantityStepper`, `QuantityStepperDemo`

### Storefront

- `EditorialSplit({ content, media, reverse?, className? })` — 2-col from `lg`
- `ProductMediaPlaceholder({ label, accent?, aspect?, note? })`
- `CollectionCard({ collection, locale, title, description, fromLabel, href? })`
- `ProductCard({ product, locale, title, description, previewLabel, availabilityLabel })`
- `TrustStrip({ items: string[] })`
- `SiteHeader`, `SiteFooter` — client nav + locale switch via `next-intl` `Link`

### Motion

- `FadeIn` — subtle entrance wrapper for hero

Extend new storefront UI through these primitives; restyle via tokens, not raw hex.