# CANDY — Prompt 01 of 06
## Visual foundation, project bootstrap and design engineering

**Execution mode:** Cursor Agent / coding mode. **This is an implementation task, not a plan-only task.**

Read this entire file before editing anything. Inspect the repository, make a short implementation plan, then execute it without waiting for another approval unless an essential blocker or destructive operation requires a decision. Finish with running code, screenshots, test results and a clear handoff. Do not implement Prompts 02–06 yet.

---

## 1. Mission and non-negotiable outcome

You are the lead creative frontend engineer, art director, design-system architect and technical lead for Candy, a contemporary Moroccan beauty e-commerce brand. Your responsibility is to build a beautiful and technically sound foundation that subsequent coding agents can extend without degrading its visual identity.

Design is a primary product requirement. The finished site must look like a bespoke, art-directed beauty brand, not a default UI kit or generic AI-generated storefront. It must also be fast, accessible, maintainable and usable on ordinary Moroccan mobile phones.

At the end of this prompt, the founder must be able to run the project locally and see:

- A polished, responsive editorial preview at the home route, including the real typographic hierarchy, masthead, hero, collection cards and a sample of the brand's commerce components.
- A dedicated development-only visual design lab containing the reusable components and their states.
- A separate development-only **working real-time 3D feasibility scene**, with a hinged Candy-style carton, representative product silhouettes and a controlled opening animation. This is an engineering proof, not the final cinematic production scene.
- Correct French LTR and Arabic RTL layouts.
- A documented visual asset inventory, design decisions, component contracts, 3D asset contract and repeatable visual testing process.

Do not claim completion if the application has only been scaffolded or documented. Do not confuse a flat illustration, a rendered image or a CSS transform with a working real-time 3D scene.

## 2. Business and product context

Candy (`candy.` / `كاندي`) is a small family-run Casablanca beauty business. The founder is a software and AI engineer managing the website, marketing and analytics. An experienced family partner handles physical sourcing, packaging and fulfillment. Inventory starts small and grows based on real demand.

The product universe includes Moroccan and Saharan beauty rituals: Tabrima (التبريمة الصحراوية), white Sqala (الصقلة البيضاء), Aker Fassi scrub (كوماج بالعكر الفاسي), traditional black soap (الصابون البلدي), Ghassoul (الغاسول المغربي), hammam gloves, henna, herbal hair preparations (المشاط الهندي), affordable Arabic perfumes, musks, oud and oriental fragrances. Curated beauty boxes are the primary commercial offering. The products and packaging must look desirable yet realistic for a low-inventory family business.

Primary creative line: **Ancient rituals. Modern attitude.**

Arabic brand line: **طقوس الجمال بطريقتك**

Commercial constraints:

- Morocco, MAD/DH; French and Arabic, genuine RTL support; Darija may be used in approved campaigns.
- Cash on delivery only; no card entry, payment gateways, payment integrations or mandatory customer accounts.
- Mobile-first, especially social-ad visitors; guest cart and short COD form in later prompts.
- Clear product information, quantities, prices, shipping and availability when verified; no hidden fees.
- No fake customer reviews, best-seller rankings, ratings, sale countdowns, sales figures, certifications, safety/medical claims, or unsupported origin/delivery claims. Never copy these from generated mockups. Brand name/domain/trademark clearance and actual product compliance are not yet established. No registered trademark symbol.
- Phase 01–06 are the visual storefront foundation. Production persistence, secure administration, courier APIs, inventory concurrency, live analytics and real order dispatch are later tasks. This phase must not collect or transmit real customer data.

## 3. Inputs and reference discovery — do this first

The founder will put supplied design images in a folder at the project root, preferably `designs/`. The current prompt is under `prompts/`. The initial repo may be otherwise empty, or may already contain work.

1. Inspect the current directory, Git status, existing README, rules, package manager, source tree, and available assets. Preserve everything that belongs to the founder. Never delete or overwrite originals, reset Git, or run destructive commands.
2. Locate `designs/`, `references/`, `design/`, `assets/references/` or another clearly identifiable folder containing the reference images. Search case-insensitively and handle spaces and parentheses in filenames. Do not assume a fixed filename order. Do not recursively scan dependencies or the user's home directory.
3. Actually view the supplied images using available image/vision or browser tools. A filename listing is not visual inspection. If many images are present, make a local thumbnail contact sheet if possible, then inspect the most relevant full-resolution images. If the tool cannot read images, document that limitation; do not pretend to have seen them. If the folder is missing, continue with the provisional brief below, report the blocker, and do not claim reference fidelity.
4. Create `docs/REFERENCE_MAP.md`: for each relevant image, record path, role (logo, brand board, packaging, homepage desktop/mobile, collection, product, checkout, campaign), specific visual cues, inconsistencies, and proposed priority. Map every major preview section to its source. Keep reference images outside the public runtime bundle. Do not display entire UI screenshots or brand boards as website content.
5. Create `docs/ASSET_REGISTER.md` listing original source, intended usage, rights/status (`reference-only`, `prototype`, `approved`, `missing`), expected production replacement, and local asset path. Never assume a generated reference is approved final product photography or a printable label. Use only supplied, self-created or explicitly licensed media. No random hotlinks, paid asset purchases or external image-generation/API calls without authorization.

### Reference hierarchy and provisional creative decision

The founder's references include a simplified line-art woman with perfume inside a circular/arched Moroccan emblem, an older elaborate floral illustration, serif `candy.` wordmarks, ivory/burgundy storefronts, beauty box collection cards, mobile and desktop editorial homepages, COD checkout layouts, and packaging boards in earthy tones.

Use the simpler illustrated emblem as secondary storytelling material and the serif lowercase wordmark with terminal dot as the primary web masthead. The elaborate illustration is for editorial or gift-box storytelling, not every small component. Prefer the split editorial homepage composition, open-box photography, warm natural lighting and understated product cards shown in the supplied homepage designs. Use the collection and product page references to establish reusable proportions, not as rigid pixel-copy targets. Treat all mockup prices, delivery promises, ingredient claims and ratings as illustrative.

If references conflict (e.g. serif versus rounded sans wordmark, colorful packaging versus subdued packaging, multiple palette values), select one provisional coherent direction, explain the choice in `docs/DECISIONS.md`, and continue. Do not combine all competing styles. The founder's next review may revise the provisional direction. Do not label a hand-drawn approximation as the final original logo.

## 4. Six-prompt scope and guardrails

| Prompt | Scope |
|---|---|
| 01 (this task) | Bootstrap, design tokens, assets audit, visual lab, small editorial homepage preview, real-time 3D technical spike, tests. |
| 02 | Full responsive flagship homepage and polished static composition. |
| 03 | Production-quality interactive box unboxing, cinematic art direction and motion, 3D asset production/integration and performance validation. |
| 04 | Collections, catalogue, product detail and box conversion pages. |
| 05 | Guest cart, COD checkout, confirmation and customer-facing mock order journey. |
| 06 | Visual consistency, production-like visual QA, accessibility, RTL and performance polish. |

Do not build the full catalogue, production 3D experience, checkout backend, authentication, payment, ERP or admin in this task. No database required for the visual preview. Prefer a few excellent components over many incomplete screens.

## 5. Bootstrap the application safely

- Use a supported Node LTS compatible with the chosen Next.js stable release. Check actual installed Node and package manager versions and official requirements. Use the existing package manager and one lockfile; default to npm for an empty repo. Record exact resolved versions, commands and compatibility choices.
- Use Next.js App Router, React, strict TypeScript, Tailwind CSS, ESLint and a single source tree under `src/` if this is a new project. If the repo is already structured, adapt instead of migrating for cosmetic reasons.
- If `create-next-app` refuses a non-empty directory because `designs/` and `prompts/` exist, scaffold safely in a temporary directory and merge only inspected new files into the root, or configure Next.js manually. Do not make a second app nested under the intended root or move the founder's inputs out of the repo. Do not overwrite files without reviewing them.
- Configure `@/*` aliases; consistent formatting; package scripts for `dev`, `build`, `start`, `lint`, `typecheck`, and relevant tests. Use scripts compatible with the installed Next.js/ESLint versions (do not assume `next lint` exists). Commit a lockfile. Never use `--force` or `--legacy-peer-deps` to hide conflicts.
- Use `next-intl` or an equivalent established locale mechanism, with `/fr` and `/ar`; root may redirect to `/fr`. Use valid locale segments and correct `lang` and `dir` on the document. No hard-coded mixed-language paragraphs; bilingual brand lockups and product names are deliberate exceptions. Locale switching preserves the current route where possible. Use logical CSS properties for spacing and layout. Format money with locale-aware formatting and MAD; use integer minor units in fixtures to avoid float rounding later.
- Use Next.js font and image optimization. Prefer a real licensed editorial serif (e.g. Cormorant Garamond or Playfair Display), a readable UI sans (e.g. Inter), and Cairo or another readable Arabic family. Choose one coherent system based on reference inspection and actual glyph coverage. Use `next/font` where compatible. Keep payload small; if network font retrieval is blocked, use a documented local/system fallback rather than failing the build. Fonts are not the custom logo.
- Use Server Components by default and keep client components focused on interactive islands. Do not mark every page as `use client`.
- Use custom React/CSS primitives. If necessary, use accessible headless primitives or selected shadcn/ui components for behavior, restyled to Candy tokens. Do not install a complete component collection or allow default shadcn appearance to define the store.
- Install Motion only if needed for the small preview interactions. Install compatible stable `three`, `@react-three/fiber` and `@react-three/drei` for the isolated spike. Verify peer dependencies against the actual React version (e.g. Fiber v9 pairs with React 19; verify current stable docs). Do not choose alpha/beta 3D packages for novelty. Defer GSAP until the production choreography task if unused now. Keep 3D imports outside shared storefront entry points.
- Add Playwright with a minimal local browser setup. Do not claim browser tests were run if installation or execution was unavailable. No external credentials needed.

Suggested structure (adapt to existing project):

```text
candy/
  prompts/01-candy-visual-foundation.md
  designs/                       # founder inputs, read-only, not served
  docs/
  .cursor/rules/
  public/
    brand/
    images/
    models/
    textures/
  src/
    app/[locale]/
      page.tsx
      (dev)/design-lab/page.tsx
      (dev)/scene-lab/page.tsx
    components/
      ui/
      brand/
      storefront/
      motion/
      three/
    config/
    fixtures/
    i18n/
    lib/
    styles/
  messages/fr.json
  messages/ar.json
  tests/
  artifacts/p01/
```

Development lab routes must be unavailable in production by default (e.g. environment gate with `notFound()`); do not rely on robots.txt for access control. If tests need access in a local production build, use an explicit test-only flag and never enable it on the deployed site.

## 6. Visual system — implement, do not just describe

Aim for modern Moroccan editorial beauty: warm, sensorial, restrained, confident and affordable-premium. Product visuals lead; typography and spacing provide sophistication; Moroccan references appear through selective details rather than ornamental overload. Avoid bubble-heavy SaaS layouts, default rounded cards everywhere, gratuitous gradients, oversized navigation, generic icon badges, stock-luxury clichés and fake gold metallic effects.

### Provisional palette (adapt only after reference audit)

| Token | Candidate | Role |
|---|---|---|
| canvas | `#F8F3E9` | Main warm ivory background |
| surface | `#FFFDF8` | Elevated neutral surfaces |
| brand | `#781D38` | Berry/burgundy signature, actions, logo |
| brand-deep | `#68132C` | Strong brand states |
| rose | `#D58FA3` | Editorial accents |
| blush | `#F5D6DD` | Soft accents/background |
| antique-gold | `#C9AA70` | Restrained decorative accent only |
| espresso | `#35242A` | Main text |
| sand | `#D8B89A` | Warm packaging tones |

Define semantic CSS custom properties and map them to Tailwind using the installed version's idiomatic setup. Define text-muted, border, focus, success/error and interactive states with tested contrast. Do not use gold or pale rose for small text on ivory unless contrast passes. Collection accents may include terracotta and sage; they must not replace the core brand color. No automatic dark-mode restyling of the public brand.

### Layout and typography

- Use a restrained responsive type scale with fluid display sizes (e.g. desktop 56–76px, mobile 36–44px as starting points), comfortable paragraph line height, and UI text that remains readable at narrow widths. Arabic needs its own appropriate line heights and no Latin-style letter spacing.
- Use a 4/8-based spacing scale, consistent horizontal gutters (around 16–24px mobile, 48–80px desktop depending on viewport), and a desktop content max-width around 1280–1440px. Permit deliberate full-bleed editorial sections.
- Establish a clear contrast between display serif and supporting sans. Wordmark must preserve terminal dot and be separate from general font system. If a standalone usable wordmark is missing, make a clearly documented provisional text/SVG wordmark, not a fake trace of the supplied image. Do not stretch or embed the whole illustration into the nav.
- Use modest border radii, subtle hairline borders and restrained elevation. Product imagery should have consistent aspect ratios and natural warm color grading; avoid random crops or unrelated stock photos.
- Touch targets: aim for 44x44 CSS px; keyboard navigation, visible focus, semantic controls, appropriate alt text, WCAG 2.2 AA contrast as a baseline. Test reduced motion and 200% text zoom. Do not rely on hover on mobile.

### Build these reusable pieces

Implement brand-aware variants and typed props. Keep the API small and composable.

- `Wordmark`, `BrandEmblem` (only if an appropriate asset is available), `Container`, `SectionHeading`, `EditorialSplit`.
- `Button` (primary, secondary, text, icon; focus/disabled/loading states), `IconButton`, `TextInput`, `Select` (native or accessible headless), `QuantityStepper` (clamped bounds), `Price`, `ProductCard`, `CollectionCard`, `TrustStrip`, `EmptyState`.
- `SiteHeader` with responsive nav, accessible menu, locale switching and brand placement; `SiteFooter` with only actual destinations. Product cards and cart preview may link to a local demo section or clearly marked placeholder route, not broken URLs or simulated live sales. Navigation not implemented yet must be clearly indicated or omitted.
- A simple optional reduced-motion-aware interaction primitive for subtle transitions. Keep animation out of global layout logic.
- Typed local fixtures for 2–3 example boxes and 2–3 products. Separate product ID, localized title, short description, display price, image key and fixture availability. Clearly identify them as preview data and never render fake ratings/claims. Use fixtures only through a narrow catalogue interface so a later backend can replace them.

### Implement the editorial home preview

Use the desktop and mobile reference compositions: restrained announcement strip if content is known (e.g. `Paiement à la livraison`), brand masthead, strong split hero (headline, Arabic brand line only as intentional brand lockup, concise description, CTA; right-side open-box product visual), a compact row/grid of ritual collections, a featured box section and a minimal footer. On mobile, prioritize imagery, clear headline and reachable CTA. Do not build the final long homepage yet.

If a clean product-only image is supplied, optimize and use it. If the only reference is a whole UI screenshot/board, do not use the entire screenshot or crop in captions/UI or invented labels. A clean permitted mockup crop can be used as explicitly marked temporary design media when appropriate; otherwise use a tasteful self-created placeholder composition with the intended image slot and document what asset is missing. No broken image URLs. The preview should still be visually coherent without photos. Never make it appear that mockup packaging or products are ready for sale.

### Development design lab

Create `/fr/design-lab` and `/ar/design-lab` in development/test only. Render tokens, typography specimens, buttons, inputs (valid/error/disabled), price, stepper, cards, nav/mobile-menu states, empty state and brand asset variants. Use realistic preview text from the product universe, not lorem ipsum. Each component should show its relevant states and be keyboard usable. Include a clear link to the scene lab. Keep this internal route out of public navigation and sitemap.

## 7. Professional 3D architecture and working feasibility spike

**3D is an essential differentiator, not decoration.** The production feature in Prompt 03 should aim for commercial beauty-campaign quality: real dimensional packaging, controlled physical materials, tasteful studio lighting and cinematic unboxing. Establish the foundation now so the eventual implementation is not an afterthought.

### 7.1 Art direction and future shot list (document in `docs/THREE_D_DIRECTION.md`)

- Signature subject: a Candy hinged kraft/cardboard mailer with berry/ivory brand print, subtle deboss-like pattern or ink detail, believable thickness, folded edges and interior insert. It contains sample jars, a perfume bottle and glove/soft accessory. Real product geometry/labels must later be based on measurements and approved assets.
- Composition: editorial warm ivory studio environment, soft shadows, close-up details, controlled reflections, warm highlights; no neon, gaming aesthetic, excessive bloom, particles, gratuitous spinning or generic floating cubes.
- Narrative: establish closed box in a three-quarter hero shot; deliberate opening; reveal interior items; optionally lift one product and settle; allow replay and click/tap exploration with readable DOM product details. Keep camera motion restrained and avoid geometry collisions. Do not hijack scrolling or obstruct the CTA.
- Desktop may support pointer-based exploration and controlled scroll choreography. Mobile must have tap-based opening with a predictable fixed camera and normal page scrolling. No hover-only content. Keyboard equivalent and reduced-motion still state. Checkout never depends on WebGL.
- This is a proposed scene, not a claim about final physical packaging. Product label accuracy, materials, real-world dimensions and licensing remain founder-approved inputs.

### 7.2 Model and asset interface

Define a typed scene interface and asset manifest under `src/components/three/` and `src/config/` (or equivalent). Keep mesh/texture loading separate from sequence/timing logic and outside the main storefront bundle. Define expected model format (glTF/GLB), coordinate convention, approximate meters scale and origin, named nodes/pivots (`Box_Base`, `Box_Lid_Hinge`, `Box_Lid`, `Insert`, `Jar_01`, `Jar_02`, `Perfume_01`, `Glove`), label/material slots and optional animation clips. The hinge should rotate about its back edge, not its center. Define closed/open camera targets and bounds, fallback poster key, and a state machine such as `closed → opening → open → closing` with deterministic replay/reset. Set a documented plan for replacing procedural geometry with a properly modeled GLB without changing the public component API.

Write `docs/3D_ASSET_BRIEF.md` for a Blender/modeling agent: required individual meshes and pivots, bevels, thickness, UVs, brand label texture placement, PBR materials, real scale, lighting references, export checks, licensing, source `.blend` and optimized `.glb` plus poster renders. Do not pretend Blender, high-fidelity models, HDRIs or final product photography are available when they are not. Prefer a local reproducible asset pipeline; future compression may use Meshopt/Draco and KTX2 only when the corresponding decoders/loaders are configured and verified. Do not invent download links or use unlicensed assets.

### 7.3 Build a genuine technical spike

Implement a separate route `/fr/scene-lab` (and Arabic equivalent if straightforward). Use actual Three.js geometry with React Three Fiber, perspective or orthographic camera appropriate for product photography, warm background, subtle shadow receiver, directional/area-like key/fill/rim lighting, matte cardboard and physically based jar materials. Create a simple carton with separate base, sides and a hinged lid, 2 representative jars and one bottle. Use believable proportions, rounded/beveled edges where practical, simple labels derived from provisional brand typography, and avoid interpenetration. Procedural geometry is acceptable **for this spike only**; do not pass it off as the final hero model.

- Provide DOM buttons `Open box`, `Close box`, and `Reset`, with correct localized accessible names/state, and keyboard usability. Animate lid rotation with deliberate easing and correct pivot. Keep camera framed, prevent awkward clipping, and make the closed and open states visually clear. Keep DOM controls independent from GPU rendering.
- Render the Canvas as a dynamically imported client-only module; do not set `ssr:false` directly in a Server Component. Reserve a stable aspect ratio before the scene loads. Show an intentionally designed static fallback (local original SVG or poster with alt/description, not a blank canvas). Handle load failure, unavailable WebGL and context loss. Support a deterministic `?fallback=1` test mechanism in the lab.
- Reduce motion: show a meaningful still or instantaneous state change, no automatic animation. On touch, do not capture vertical scroll. Use capped DPR and bounded draw calls. Prefer demand rendering when idle; schedule invalidation correctly during active animations, suspend offscreen work, and clean up subscriptions/resources. No per-frame React state updates. Do not add several canvases or global 3D background.
- Create a reusable `SceneShell` / `BoxExperience` contract. The main preview home should not import/load the 3D engine by default during P01. The lab exists to prove it works before P03 integrates the hero experience.
- Capture actual screenshots of closed/open states at desktop and mobile. If a real GPU is unavailable, run an available software-WebGL browser configuration where feasible and report the environment. Browser tests can verify fallback when WebGL is unavailable; they cannot certify visual 3D performance on real devices. Do not fabricate frame-rate measurements.

### 7.4 Proposed engineering budgets

These are project targets, not claimed measured outcomes. Measure and record when possible; report any exception with cause and mitigation.

- Public homepage lab-free route: no eager Three.js bundle or GLB downloads.
- Future production scene: aim for <= 2 MB initial compressed scene assets (excluding cached renderer); consider a <= 1 MB mobile variant, use a fast poster fallback, and refine budgets based on actual render quality. Track geometry, texture, decoder and transfer costs separately.
- Target smooth 60 FPS on capable hardware and adaptive quality on weaker devices; verify real-device performance later. Never require continuous rendering when scene is idle.
- Field goals for public pages: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 at 75th percentile; a local lab test is not field data. Do not fake Lighthouse or Core Web Vitals scores.
- Keep checkout and product text outside Canvas, accessible, indexable and usable even if all 3D fails.

## 8. Documentation and persistent agent rules

Keep documentation concise, practical and grounded in implementation. Create/update:

- `README.md`: prerequisites, exact commands, routes, preview limitations, how to capture screenshots, how to run tests.
- `docs/PRODUCT_REQUIREMENTS.md`: business scope, six phases, visual MVP, future production boundaries.
- `docs/DESIGN_SYSTEM.md`: chosen tokens, font choices, component APIs, breakpoints, reference decisions, image ratios, RTL, accessibility.
- `docs/ARCHITECTURE.md`: application modules, server/client boundaries, fixture adapter, asset and 3D boundaries, future commerce interfaces.
- `docs/DECISIONS.md`: actual version choices, reference conflicts, chosen provisional direction, remaining approvals, blockers.
- `docs/PROGRESS.md`: mark only work actually completed; record screenshot paths, test status and next phase entry conditions.
- `docs/REFERENCE_MAP.md`, `docs/ASSET_REGISTER.md`, `docs/THREE_D_DIRECTION.md`, `docs/3D_ASSET_BRIEF.md` as specified above.

Create a concise root `AGENTS.md` and persistent `.cursor/rules/` project rules, following the currently supported format (normally `.mdc` with appropriate frontmatter). Avoid duplicating huge prompts. Core always-applied rules should require reading current phase and design decisions, protect approved references/tokens, prohibit fake commercial facts and payment features, require visual verification and limit task scope. More specific rules may be scoped to frontend, three and tests. State explicitly: do not silently redesign approved pages, alter snapshots to hide a regression, or mark incomplete work completed. Later prompts may extend but not discard these rules without rationale and founder approval.

## 9. Quality gates — run, inspect, fix, repeat

Use the actual rendered application, not source code alone, to assess quality.

1. Run dependency install, lint, TypeScript check and production build. Fix errors. Run dev/local test server and ensure startup instructions work. If a step cannot be executed, record the exact blocker and command.
2. Capture full-page desktop (1440x900), tablet (768x1024) and mobile (390x844) home preview screenshots; test an additional 320px mobile viewport for overflow. Capture Arabic RTL desktop and mobile. Capture design lab desktop and mobile. Capture actual 3D lab closed/open and forced fallback states. Store evidence in `artifacts/p01/` with descriptive names. Do not screenshot secrets or real customer data.
3. Visually inspect the captured images using available tools. Compare with specific source references. Evaluate composition, wordmark, font hierarchy, spacing, photo crop/placeholder treatment, color, contrast, cards, header, mobile flow, Arabic shaping and RTL alignment. Fix high-impact issues, recapture and report residual differences. If visual inspection is unavailable, say so explicitly; screenshot existence is not design approval.
4. Implement and run Playwright tests for root locale routing, home FR/AR (`lang`, `dir`), working locale switch, mobile menu toggle/keyboard close, stepper bounds, visible/usable primary CTA, no horizontal overflow at tested widths, no broken asset loads or uncaught page errors, and 3D lab controls/fallback/reduced motion. Test that normal public home does not request 3D engine/model resources initially, with a reliable network/bundle inspection method and documented limitations. Verify dev routes are not exposed by default production config. If browser/GPU limits prevent one test, record skipped reason rather than silently passing it.
5. Set up deterministic screenshot capture and candidate visual regression comparisons with stable viewport, fonts, locale, reduced motion and fixed fixture data. Avoid dynamic Canvas pixel comparisons across incompatible GPUs; test scene state and review rendered captures. Candidate screenshots are **not** golden baselines until founder approval. Do not automatically update accepted snapshots to fix failures. Separate output artifacts from the reference input folder.
6. Check basic accessibility: focus order, focus visibility, controls with names, no color-only meaning, contrast, `prefers-reduced-motion`, and no keyboard trap. Use an automated axe scan if available and manual inspection; do not claim full WCAG conformance from automated checks alone.
7. Check `git diff` and changed paths. No leaked secrets, giant unnecessary image copies, unapproved downloads, dependency cache, or unrelated edits. Add sensible `.gitignore` for build output and test traces; preserve source assets, docs, prompts and references. Do not push or deploy or make irreversible changes. If the founder has not requested commits, provide a suggested checkpoint commit rather than committing automatically.

### Visual acceptance rubric (candidate, not a fabricated score)

| Area | Weight | Evidence |
|---|---:|---|
| Art direction and reference fidelity | 25 | Actual screenshots; distinctive Candy composition and deliberate choices |
| Typography and spacing | 20 | Consistent hierarchy, correct Arabic, legible body text |
| Asset and product presentation | 15 | Credible imagery or explicitly documented tasteful placeholders |
| Responsive UX | 20 | 1440/768/390/320 widths, menu, CTA, no overflow |
| Component consistency and accessibility | 10 | States, keyboard, contrast, reduced motion |
| 3D engineering readiness | 10 | Actual hinged 3D spike, fallback, isolation, asset contract |

All essential functionality and safety gates are mandatory regardless of visual score. Founder approves aesthetics; do not self-award a score to imply approval.

## 10. Definition of done

- [ ] Reference folder discovered and visually inspected where tools allow; conflicts and selected references documented.
- [ ] Project runnable, exact dependencies compatible, lockfile present, no destructive file changes.
- [ ] Shared design system exists in actual CSS/components, not merely docs.
- [ ] Responsive editorial home preview and development design lab work in French and Arabic.
- [ ] Genuine real-time 3D lab opens/closes a hinged box with independent controls, accessible fallback and isolated imports; screenshots available or a precise rendering blocker recorded.
- [ ] Local fixtures clearly distinguished from verified business data; no live payment/orders/claims.
- [ ] Lint/typecheck/build/browser tests executed where possible; failures fixed or explicitly reported.
- [ ] Screenshot evidence inspected, candidate visuals and remaining problems recorded.
- [ ] Persistent agent rules, design/architecture docs and 3D asset brief in place.
- [ ] `docs/PROGRESS.md` reflects actual completion, not desired completion.

Do not start P02 automatically. If any mandatory gate cannot be met because of environment/asset/tool limitations, mark P01 partial and explain the exact next action. Do not substitute an unrelated feature or elaborate planning document for the missing implementation.

## 11. Final handoff format

Respond with:

1. **Status:** complete / partial / blocked, with one sentence explaining.
2. **What was implemented:** routes, components, docs and relevant changed files.
3. **Design choices:** reference paths actually viewed, selected logo/palette/fonts, contradictions and rationale; assets requiring replacement.
4. **How to run:** exact local commands and URLs.
5. **Evidence:** actual screenshot file paths and short description of what was visually inspected; open and closed 3D captures and fallback.
6. **Verification:** exact test/build commands and results, known limitations, measured data only.
7. **Decisions for founder:** no more than the most important visual or asset questions; mark approval pending.
8. **P02 readiness:** outstanding work and suggested checkpoint commit message.

Stop there. Wait for the founder to supply Prompt 02. Do not generate Prompt 02 yourself.

## Technical reference reading (verify against installed versions)

These official sources inform this task; use them rather than stale tutorials or guessed APIs:

- Cursor agent best practices: https://cursor.com/blog/agent-best-practices
- Next.js App Router installation: https://nextjs.org/docs/app/getting-started/installation
- Next.js server/client boundaries: https://nextjs.org/docs/app/getting-started/server-and-client-components
- Next.js fonts: https://nextjs.org/docs/app/getting-started/fonts
- Next.js lazy loading: https://nextjs.org/docs/app/guides/lazy-loading
- React Three Fiber installation/compatibility: https://r3f.docs.pmnd.rs/getting-started/installation
- React Three Fiber performance scaling: https://r3f.docs.pmnd.rs/advanced/scaling-performance
- Khronos glTF: https://www.khronos.org/gltf/
- Khronos KTX: https://www.khronos.org/ktx/
- Playwright screenshot comparisons: https://playwright.dev/docs/test-snapshots
- Core Web Vitals: https://web.dev/articles/vitals
- Localization library docs: https://next-intl.dev/
- Accessibility standard: https://www.w3.org/TR/WCAG22/

**Begin now: inspect the repository and reference images, then build and verify the foundation.**
