# Agent guide — Candy repository

## What this repo is

Prompt **05–06** COD commerce on the Prompt **01–04** storefront for **candy.** (`candy.` / كاندي): bilingual beauty e-commerce with guest COD orders and a single admin workspace. Stack: Next.js 16 App Router, React 19, Tailwind CSS 4, `next-intl` (fr/ar), Prisma/SQLite, Auth.js. Catalogue: 7 products + 3 packs from `assets/`. No WebGL / Three.js. Ordering gated by `CANDY_ORDER_MODE`; prices editable in Admin → Catalogue.

## Read first

1. `prompts/02-candy-flagship-homepage-v3.md` (active) and `prompts/01-candy-visual-foundation.md` — P03–P06 out of scope unless asked.
2. `docs/DECISIONS.md` — palette, catalogue, hero/scene-slot choices.
3. `docs/REFERENCE_MAP.md` + `docs/ASSET_REGISTER.md` — designs/ are reference-only; photography from `assets/`.

## Non-negotiables

- **No fake social proof**: no star ratings, review counts, bestseller badges, countdown timers, or delivery/certification claims copied from mockups.
- **COD only**: no card fields, gateways, Apple/Google Pay, or advance payment.
- **No ®** on the brand; wordmark is provisional typography (`Wordmark`), not traced logo art.
- **Catalogue fixtures** for IDs/recipes/copy; prices (`priceMinor` centimes) are placeholders — override in Admin.
- **Protect tokens**: edit `src/styles/globals.css` `@theme` and reuse Tailwind theme keys (`bg-brand`, `text-espresso`, etc.) — avoid ad-hoc hex in components.
- **No 3D**: do not add `three`, `@react-three/*`, WebGL canvases, or orbit viewers.
- **References**: `designs/` and `prompts/` stay outside the public bundle (`next.config.ts`).

## Key paths

| Area | Location |
|------|----------|
| Homepage sections | `src/components/storefront/HomePreview.tsx` |
| Catalogue adapter | `src/lib/catalogue.ts` → `src/fixtures/catalogue.ts` |
| i18n | `messages/{fr,ar}.json`, `src/i18n/` |
| Design lab | `src/app/[locale]/(dev)/design-lab/` |
| Bag / checkout | `src/app/[locale]/panier`, `commande` |
| Admin | `src/app/[locale]/admin/` |
| Commerce | `src/lib/commerce/`, `src/lib/cart/` |

## Dev labs

Gated by `src/lib/dev-routes.ts` (`isDevLabEnabled`). Production 404 unless `CANDY_ENABLE_DEV_LABS=1`.

## Verification before claiming “done”

- Run `npm run lint` and `npm run typecheck` after substantive edits.
- **Do not claim** screenshots or Playwright results unless you ran them and artifacts exist; update `docs/PROGRESS.md`.
- Visually compare storefront changes against Board 5 palette and homepage refs (13)/(14), not neon “Sensory Playground” boards.

## Commits

Only when the user explicitly asks. Do not commit secrets or `designs/` originals as “generated assets.”

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
