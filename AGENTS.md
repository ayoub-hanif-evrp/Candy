# Agent guide — Candy repository

## What this repo is

Prompt **01** visual foundation for **candy.** (`candy.` / كاندي): bilingual beauty e-commerce **preview**, not production commerce. Stack: Next.js 16 App Router, React 19, Tailwind CSS 4, `next-intl` (fr/ar), isolated Three.js spike.

## Read first

1. `prompts/01-candy-visual-foundation.md` — scope guardrails (P02–P06 out of scope unless asked).
2. `docs/DECISIONS.md` — provisional palette and rejected directions.
3. `docs/REFERENCE_MAP.md` — map UI work to `designs/` JPEGs; **do not ship reference boards as site content**.

## Non-negotiables

- **No fake social proof**: no star ratings, review counts, bestseller badges, countdown timers, or delivery/certification claims copied from mockups.
- **No payments**: no card fields, gateways, or checkout capture in P01.
- **No ®** on the brand; wordmark is provisional typography (`Wordmark`), not traced logo art.
- **Fixtures only** for catalogue/prices (`priceMinor` in centimes); label as preview in UI.
- **Protect tokens**: edit `src/styles/globals.css` `@theme` and reuse Tailwind theme keys (`bg-brand`, `text-espresso`, etc.) — avoid ad-hoc hex in components.
- **3D isolation**: import `@react-three/*` only from `src/components/three/` and dev lab routes; use `SceneLabClient` (client mount + dynamic import) — never pull Three into the home server path.
- **References**: `designs/` and `prompts/` stay outside the public bundle (`next.config.ts`).

## Key paths

| Area | Location |
|------|----------|
| Homepage sections | `src/components/storefront/HomePreview.tsx` |
| Catalogue adapter | `src/lib/catalogue.ts` → `src/fixtures/catalogue.ts` |
| i18n | `messages/{fr,ar}.json`, `src/i18n/` |
| Design lab | `src/app/[locale]/(dev)/design-lab/` |
| Scene lab | `src/app/[locale]/(dev)/scene-lab/` |
| 3D contract | `src/config/three-scene.ts` |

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
