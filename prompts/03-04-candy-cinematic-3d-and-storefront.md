# CANDY — Prompts 03 + 04 of 06 (combined)
## Cinematic real-time 3D unboxing + premium catalogue, collection and product experiences

**Execution mode: Cursor Agent / coding mode. Implement, run, inspect, fix and verify.** Read this entire document before editing. Complete the two phases in order, with a real checkpoint between them. Do not proceed to Prompt 05 (cart and cash-on-delivery ordering) or Prompt 06. This file is an implementation brief, not a request for a design proposal.

---

## 0. Mission and working rules

You are Candy's senior creative frontend engineer, real-time 3D art director, technical artist and ecommerce UX engineer.

The objective is a cohesive, memorable Moroccan beauty storefront that looks professionally designed and has a signature interactive, physically believable 3D unboxing experience. Professional art direction is essential, not optional. The 3D must actually exist and work. It must be more than an ordinary spinning cube, CSS tilt, rotating photograph, generic procedural box, animation pasted on the homepage, video masquerading as 3D or a developer demo.

Build on the existing P01 visual foundation and the latest P02 flagship homepage. Do not start a competing app, redesign the brand, overwrite existing designs/photos or introduce a second frontend stack. Use the installed framework, package manager, lockfile, locale architecture, design tokens, type system and established component conventions. Inspect exact dependency versions and their applicable docs before choosing API usage. Prefer existing compatible Three.js / React Three Fiber / Drei tooling when installed; use the existing animation stack. Add only justified compatible dependencies; never silently upgrade the entire stack.

**Two stages:**

1. **P03 — production-quality real-time 3D implementation.** Use the actual Candy pack, real visual references and exact component membership. Deliver an interactive scene in the P02 scene slot, with performance and fallback controls.
2. **P04 — complete storefront browsing experience.** Implement shop, collections, individual product detail and curated pack detail pages in both locales, with actual imagery and coherent navigation.

Do not pause merely to ask about reversible design details. If blocked by genuinely missing critical inputs (e.g. no official logo, no accurate pack photographs, broken P01/P02 foundation), identify the precise issue and continue all independently feasible work. Mark the affected phase partial; never pretend a missing visual, 3D model, measurement or test was delivered. Do not silently deploy, publish, push commits, use paid services, transmit assets to third parties or collect customer data. Preserve unrelated user edits.

### 0.1 Preflight: inspect reality first

1. Read root AGENTS.md, active .cursor/rules, existing prompts (especially P01 and **02-candy-flagship-homepage-v3.md**) and all established product, design, architecture, reference, asset, motion, 3D and progress docs. Use actual filenames if different. Resolve earlier provisional catalogue conflicts using Section 1 below.
2. Inspect Git status, routes, locale configuration, package scripts, model lab, scene shell/poster, asset registry, current catalogue, fonts, shared layout and components. Run current homepage and P01 scene lab if present. Capture before screenshots in the established artifacts convention.
3. Inspect the founder's source design folder (usually designs/ or references/) and the ten assets/ folders. Identify exact screenshots for homepage, listing, category/collection, product details, pack details, mobile views and branding. Resolve inconsistencies by prioritizing approved design decisions and latest actual product scope. If viewing images is unavailable, explicitly say so instead of fabricating evidence.
4. Inspect the P02 documentation for the chosen pack, hero/unboxing location, intended camera/lighting and actual photo roles. Make a small, justified correction if a different real pack has clearly better evidence or fit. Retain one primary scene placement.
5. Write a brief execution plan and phase-specific acceptance checks in the existing progress docs. If P02 has minor issues, fix only the required pieces; if fundamentally incomplete, report that and avoid building a parallel storefront. Preserve files the founder has edited.

### 0.2 Business and art direction

Candy (candy. / كاندي) sells affordable, giftable traditional Moroccan beauty rituals. The family partner handles procurement, preparation, packaging, fulfillment; the founder handles technology and digital acquisition. Mobile-first Moroccan shoppers arriving from social ads are the primary audience. Website in French and Arabic (genuine RTL); MAD/DH; cash on delivery only. No online payment, no mandatory account. Keep commercial readiness distinct from design-preview readiness.

Follow the existing Candy identity: modern editorial beauty, restrained Moroccan heritage, sophisticated warm neutrals and berry/rose accents, deliberate typography, fine paper, tactile materials, beautiful photography and generous white space. Use the approved logo and exact design tokens; neither generic luxury black-and-gold nor generic pink ecommerce. Prefer photographic color and texture from the assets to decorative gradients, badges, repetitive boxes, ornate arches everywhere, exaggerated shadows and filler copy.

---

# Shared authoritative scope for both phases

## 1. Actual product and asset contract

The founder's latest actual launch scope overrides all older imaginary products, fragrances, box names, dimensions, mock prices and manifest recipes. Use existing stable IDs if correctly mapped; otherwise use the proposed keys below. Document migrations rather than duplicating entities.

The source folders already exist inside the repository:

```text
assets/
├── Aker Fassi scrub/
├── Hair Serum/
├── Mchat hair preparation/
├── Naffa hair preparation/
├── Saharan Tabrima/
├── Sidr powder/
├── White Sqala/
├── باك الحمام المغربي/
├── باك العروس/
└── باك تساقط الشعر/
```

| Canonical key | Exact source folder | Arabic display name | French working display name |
|---|---|---|---|
| aker-fassi-scrub | Aker Fassi scrub | كوماج بالعكر الفاسي | Gommage à l'Aker Fassi |
| hair-serum | Hair Serum | سيروم الزيوت الطبيعية | Sérum aux huiles naturelles |
| mchat | Mchat hair preparation | المشاط الهندي | Mchat indien |
| naffa | Naffa hair preparation | النفة للشعر | Naffa pour les cheveux |
| saharan-tabrima | Saharan Tabrima | التبريمة الصحراوية | Tabrima sahraouie |
| sidr | Sidr powder | مسحوق السدر | Poudre de sidr |
| white-sqala | White Sqala | السقلة البيضاء | Sqala blanche |

Use the actual label spelling approved by the founder (particularly السقلة البيضاء / الصقلة البيضاء); preserve original folder names. French names are working translations. Do not infer medication, formula or safety claims from names or visual material. The serum is the actual hair-serum product, not an older hypothetical oil SKU.

### Exact pack recipes

| Pack key | Actual folder | Proposed public name (FR / AR) | Canonical member keys in supplied order |
|---|---|---|---|
| hammam-pack | باك الحمام المغربي | Coffret Hammam marocain / باك الحمام المغربي | saharan-tabrima, naffa, white-sqala, aker-fassi-scrub |
| bridal-pack | باك العروس | Coffret Mariée / باك العروس | saharan-tabrima, naffa, white-sqala, aker-fassi-scrub, mchat, kessa-glove (included gift) |
| hair-care-pack | باك تساقط الشعر | Coffret Rituel cheveux / باك العناية بالشعر | mchat, hair-serum, naffa |

- **Seven individual catalogue products and three packs.** Hammam = 4 products. Bridal = 5 cosmetic products plus 1 hammam glove (كيس الحمام) as included gift. Hair pack = 3 products. Sidr is standalone. No extra item or glove in the hammam pack, no Sidr in any of the three packs.
- The glove is an accessory component only, not an eighth standalone product or a stock/price fixture. It has no guaranteed dedicated photograph. Represent it separately as a gift included only in the bridal recipe.
- Keep the hair-pack source folder exactly as supplied. The suggested neutral public display name avoids an unsupported hair-loss efficacy claim; do not claim products prevent, stop or treat hair loss. Preserve a prior founder-approved name if appropriate but do not repeat unverified efficacy promises.
- Do not invent ingredients, directions, allergy/safety instructions, net weights, capacities, measurements, prices, stock quantities, discount, availability, certifications, reviews, before/after results or guaranteed delivery periods. No perfumes. The source of commercial details must be founder-approved data. Generated photography is not proof of the formula, dimensions or commercial readiness.
- Model catalogue data once (typed, localized, stable IDs, slugs, kind, category, photo keys, verified commercial fields). A pack contains references to products plus gift components. P03 model membership and P04 rendered products/contents must derive from or validate against this canonical data. Never maintain contradictory recipes in JSX, scene code and product pages. Preserve extensibility without showing imaginary items.

## 2. Existing imagery only — do not generate new product photos

- Use the P02 asset registry and inspect actual files, including Unicode and spaces, any image extension and random downloaded filenames. The actual photo count is unknown until inspected. The target is five per entity (50 distinct photos if all 10 folders are complete), not an assertion that 50 exist.
- Product roles: primary, alternate angle, visible contents/texture, close detail, contextual/lifestyle. Pack roles: front/closed, open, top, unboxed/all contents, contextual/editorial. Identify actual roles through visual review. Do not invent filenames, duplicate a photograph to pretend five distinct shots, or display a mismatched pack/product.
- Keep original assets/ untouched, use existing optimized public derivatives and stable registry. If needed extend the registry with intrinsic dimensions, roles, source/runtime paths, focal points, localized alt, quality and approval status. Produce actual file-existence and pack-reference validation. Record rejected/missing/ambiguous photos; choose a coherent available subset.
- Use the original styled backgrounds and traditional ceramics, fabrics, plaster, subtle zellige or other actual props. No default white cutouts, arbitrary stock photos, image-generation API, external image downloads, product image fabrication, screenshot-as-page or fabricated labels. Rendering an original 3D model locally and exporting technical texture maps/scene evidence are allowed; these are not new commercial product photographs.
- Packaging: only Candy in Latin script; other product-label text Arabic, beautifully readable. No printed quantities/capacities. Only the designated **front exterior face** of each pack bears the logo/brand print. All other exterior faces use the same plain unified color. Do not add graphics to blank sides, mirror Arabic, alter label text, or add false seals.
- A pack photo with wrong membership or unrealistic size must not override the recipe. Prefer trustworthy closed shots where open-box references conflict; document the issue and request corrected assets later. Retain real aspect ratios, realistic scale, legible labels, unclipped contents, intentional object-position. Do not infer exact physical measurements from pixels.

---

# Phase P03 — signature real-time 3D experience

## 3. Deliver a professionally art-directed real-time experience

The user's essential requirement: real 3D that can make Candy memorable, not a generic animation. The 3D idea should express the brand and its real product experience. Reuse the homepage poster/scene shell and composition contract established by P02. The static homepage must still be beautiful without the 3D scene.

### 3.1 Select the scene and pack

Choose the best actual pack based on all available photos, correct contents, packaging construction and visual quality. Bridal is a plausible flagship because of the richer contents, but do not select it merely by assumption if another real pack has stronger evidence. The scene models one selected pack, not three separate GPU-heavy scenes. Record its canonical key and exact source file paths, linked individual container references, chosen box material/color, front artwork, camera framing and reasons. If P02's selected pack remains valid, preserve it.

Make the featured box immediately recognizable as the same Candy box visitors see in photographs and related detail pages. Match reference photos for materials, logo position and silhouette, and faithfully depict every member of that pack.

### 3.2 Real asset production workflow (no external model purchase)

First look for founder-approved local editable models or GLB/glTF assets and actual label files. Audit models for correct geometry, units, transforms, pivot, material, texture, license/source, UVs and contents. Do not use an unrelated luxury gift box just because it is easier to import.

If no production-ready model exists:

- When Blender or another appropriate local modelling tool is available, build a reproducible model using an editable source or scripted workflow, based on actual photographs and the approved mark. Export a compact glTF/GLB with named nodes, correct pivots and reusable materials. Include source file/script, export steps and model inventory. Do not copy proprietary existing product assets or fetch paid models.
- If Blender is unavailable, implement high-quality original meshes in the existing real-time 3D renderer (e.g. custom extruded/beveled panel, lathed container profile, proper lid geometry, correct UV/material mapping, separate parts and controlled pivots). This is acceptable only if the finished result meets the visual bar. A collection of raw primitive cubes/cylinders without crafted silhouettes, cardboard thickness, caps, labels and plausible materials is not a production result.
- Use actual packaging/brand artwork to make local texture maps where possible. Create crisp UV-mapped label artwork from approved vector/text sources or carefully rectified approved label references; ensure Arabic shaping and right-to-left text are correct in the baked texture. Render or bake high-quality textures locally, with sensible resolution and correct color-space handling. Do not retype the logo inaccurately, rasterize distorted perspective text as if flat, or invent unapproved Arabic labels. If the logo/label source is insufficient, use a clearly documented provisional material and mark the artwork gap.
- Do not require GPU-heavy tools or cloud services just to get a first-pass model. Real-time implementation, source assets and static fallback should work locally. Record exactly what was authored, measured, assumed and missing.

Deliver reusable scene asset metadata: pack key, source photo paths, model/texture paths, component keys, container variants, dimensions with verification status, lid type, material parameters, transforms and presentation bounds. Distinguish proposed model geometry from manufacturing specifications.

### 3.3 Model the actual packaging convincingly

**Box:** realistic panel thickness, inner and outer faces, folded cardboard edges/seams, restrained bevels, credible lid construction, hinge or detachable lid according to actual photo evidence. No assumed hinge if the real box lifts off. The lid and body need independent transform groups and credible pivot/movement. The exterior box surface should look matte and tactile, not metallic plastic. Subtle paper grain is appropriate; do not overwhelm the product with high-frequency synthetic noise.

**Branding:** one designated front face carries approved Candy artwork. Other exterior faces remain one uniform base color, no duplicated logo, fake type, gold trim or arbitrary design. Preserve front orientation and text readability from the primary camera.

**Containers:** model each actual component shape with its real relative proportions, label wraps, lid thickness, cap separation, appropriate matte/glass/plastic material, small physically believable detailing and edges. If the actual serum vessel differs from jars, model that specific shape; do not replace it with a perfume bottle. A lid/cap need not open independently unless a validated reference or justified interaction exists. Do not fabricate powder ingredients or imply simulated contents are exact formula. If bridal, model the glove gift with plausible fabric volume, folds and texture rather than another jar.

**Pack fit:** body dimensions, interior and opening must allow the exact recipe to fit when closed. Use real measured dimensions when available; otherwise provisional relative units derived from multiple visual references. No made-up centimetre claims. Create a packing layout with component footprints, supported bases, rim/lid clearance, and sensible orientation. Check body wall boundaries and object-object intersections, including throughout the lid path. Use geometry/bounding-box checks or a documented conservative collision envelope, and visually inspect top/side views. Do not stack objects implausibly or shrink each jar arbitrarily just to fit. If measurements are contradictory, document the required founder measurements.

**Arrangement:** naturally loose, lightly staggered products reminiscent of the founder's unboxing inspiration, not a strict symmetric grid or molded tray. No impossible floating stacks, interpenetrating jars, cardboard-through-cap clipping or products bigger than the box interior. The staging can show products emerging only if designed as a deliberate editorial presentation after physical lid clearance, not products magically clipping through a closed box. Prefer grounded reveal and optional clearly separated exploration.

Use a proportional source-of-truth config so changing actual measurements later does not require rebuilding the overall scene architecture.

## 4. Cinematic scene and choreography

### 4.1 Visual treatment

Art direct it as a small beauty campaign, not a generic gaming scene. A warm, controlled studio set, with tasteful Moroccan texture/props if grounded in references. Prefer a clean staging plane that complements the real poster and site's palette, subtle plaster/paper/ceramic context, soft directional lighting, physically plausible shadows and a clearly readable product label. Avoid excessive reflective surfaces, bloom, sparkles, neon glow, strong depth-of-field blur, random objects, game-like particles or perpetual spinning. No huge generic HDRI or remote dependencies; use local lighting/environment where viable, modest environment map or original light setup. Ensure output is visually acceptable in the actual renderer, including color management, exposure and material roughness.

Define camera in relation to model bounds; compose intentionally at desktop/tablet/mobile. A three-quarter front view can show the brand, lid edge and box volume, if it matches the photo. A slight elevated reveal angle should communicate the real contents. Keep copy safe zone and scene bounds consistent with P02. Never crop off critical components or obstruct HTML controls; preserve hero LCP/poster aspect ratio.

### 4.2 Interaction sequence (proposed timing, refine visually)

- **Initial state:** actual static closed-box photograph/poster available immediately, with clear CTA such as Ouvrir le coffret / افتح الباك and a separate browse CTA. Scene not downloaded or initialized until intentional user activation (or a documented, opt-in deferred high-capability policy that does not delay the initial page; prefer explicit activation). The hero reads as a finished beauty composition without activation.
- **Loading:** stable poster while the local scene/model loads; concise localized status and ability to cancel. No full-screen or blocking preloader, no blank canvas flashes. Keep layout and primary shopping links available.
- **Ready/establish:** render the complete visually aligned closed box, settle camera in approximately 0.2–0.6s if a transition is useful. Avoid animating between unrelated photographs and objects. Opening on activation should be clear and deliberate.
- **Reveal:** smooth physically plausible lid movement (roughly 1.1–1.8s as starting point), subtle camera approach/elevation and lighting continuity. For lift-off construction, lift and move the lid to a supported side placement with a clear path, rather than bend it as a hinged lid. Use coherent easing and real transforms, not CSS fake perspective.
- **Settle:** reveal the grounded contents (roughly 0.4–0.8s). If using a carefully art-directed sequential emphasis, keep all containers correctly supported and readable. Optional subtle frame highlight/hover or product selection, never forced carousel-like motion.
- **Explore:** allow constrained inspection of the pack from a useful angle range (optional gentle orbit/drag while engaged, no free camera that loses the box). If product hotspots are implemented, map to actual visible IDs, provide equivalent HTML buttons and accessible names, show product names/details outside canvas, and link to valid detail pages once P04 exists. No tiny inaccessible floating widget or duplicate live scene.
- **Replay/close:** deterministic animation reset or physically plausible close, correct state after repeated activations, no accumulating tweens. User can return to poster to stop GPU rendering. Give a clear link to selected pack detail (P04).

Use a finite state machine or equivalent explicit reducer (poster/idle, loading, ready, opening, open, closing, error/fallback; adapt to actual implementation). Invariants: a single render scene; no overlapping irreversible transitions; rapid clicks do not break it; losing context, changing locale or navigating away cleans up effects/loads appropriately. Define interruptions (disable transitional controls or safely reverse/restart). Do not hijack native scroll, require scrolling to open or autoplay sound.

### 4.3 Exceptional visual quality is testable

Capture and inspect a closed-frame and open-frame at the actual scene size (desktop and mobile), a side/top fit-check frame and at least one intermediate animation frame. Review alongside the real pack/individual photos. Improve physical thickness, material response, lighting, scale, Arabic label legibility, placement and framing until clearly credible. A compiled canvas or an animation command is not success. If tooling cannot render it or visual fidelity is insufficient, mark P03 partial, preserve fallback and describe required assets/fixes.

---

## 5. Rendering architecture, accessibility and performance

Integrate the existing P02 scene shell rather than introduce another layout or shared global client wrapper.

Suggested module boundaries, adjusted to the codebase:
- BoxExperienceShell: server-safe poster, stable geometry, accessible surrounding copy and DOM controls.
- DeferredExperience: client-only loading boundary, capability checks, reduced-motion preference, error boundary and lifecycle.
- PackScene: local canvas, camera, lighting, model and renderer lifecycle.
- PackModel: reusable typed model config/asset loading, mesh groups, named members and material maps.
- useUnboxingController: state machine, cancellation, animation progression, reset.
- SceneControls / PackContents: HTML controls, visible alternative list and storefront links.

### Non-negotiable engineering behavior

- No WebGL/Three.js/GLB/large environment requests in the initial homepage critical path. Use framework-appropriate server/client and lazy-load boundaries; verify by network/bundle observations, not assumptions. Preload the actual poster only where justified. Share already loaded assets within the scene; do not duplicate textures or models on every render.
- Keep only one active public 3D canvas. No per-card 3D, no automatic duplicate product detail viewers, no homepage background WebGL effect in addition to the main scene. Keep P01 lab gated from public navigation and production as established.
- Responsive camera fits model by its bounds, stable shell aspect ratio, correctly reserved space; camera and poster should make a deliberate coherent transition. No accidental horizontal overflow or layout shift.
- Respect prefers-reduced-motion: default static poster with equivalent description/content; allow optional simple non-animated viewing only if appropriate and explicitly requested. No forced movement. Provide normal HTML controls (keyboard Tab/Enter/Space), instructions and labels in both languages, focus styles, meaningful loading/error announcements, and an accessible exit. Canvas is not the only path to shop or understand pack contents.
- WebGL unavailable, context lost, module/asset load failure, reduced motion, slow/low-resource device: keep poster and useful alternative. Error boundary prevents page crash; no retry loop. Offer a user-controlled retry where appropriate. On mobile, preserve page scroll; use intentional drag mode, concise controls and touch targets. Capability signals are imperfect; do not block all mobile devices by UA sniffing.
- Use demand-driven frames where the installed rendering approach supports it; render during interpolation, drag or camera changes and stop unnecessary idle animation. Limit adaptive device pixel ratio and shadow resolution. Compress geometry/textures only if supported by the existing stack and measured; do not impose decoders or giant textures without justification. Prefer modest draw calls, reuse shared materials/geometries, no unnecessary postprocessing. On leaving scene, dispose resources created locally; release RAF, listeners, timers, subscriptions and avoid disposing shared cached assets prematurely. Pause when offscreen/hidden where practical.
- Suggested provisional budgets: target initial interactive 3D download (scene JS + model + textures/environment) around 1–2 MB compressed if visually possible; compare actual measurements and justify tradeoffs rather than destroying quality or claiming a promised score. Aim responsive 60 fps on suitable hardware and at least usable smooth motion on capable mobile; measure where hardware/tools allow, offer static fallback rather than force quality. Keep P02 homepage LCP/CLS objectives intact. Do not invent device/FPS/Lighthouse measurements. Set concrete measured budget notes after inspecting existing assets.
- Verify that Arabic labels on actual model textures are not reversed, text shapes properly, and site RTL mirrors DOM layout without reflecting the 3D world or logo.

## 6. P03 acceptance checkpoint (then continue to P04)

Run existing lint, typecheck, relevant unit/integration tests and production build; run browser checks against actual served application where available. Add focused tests for pack member mapping, scene transitions/reset/repeated activation, asset existence, basic geometry fit check, fallback and reduced-motion logic. Validate activation/loading/ready/open/replay/close/error, navigation cleanup, mobile scroll and keyboard.

Record:
- Exact chosen pack, recipe, images, model and textures, source scripts, dimensions verified vs provisional.
- Screenshots: homepage static and active scene desktop + mobile, closed/open/side/top views, intermediate frame, Arabic view, fallback and reduced-motion.
- Real bundle/network/asset sizes and observed runtime performance, with environment and skipped reasons. Validate no 3D requests on initial page before activation and no blank/broken fallback.
- Documentation: docs/THREE_D_DIRECTION.md, editable model/source brief, docs/ASSET_REGISTER.md, docs/PROGRESS.md, docs/DECISIONS.md and architecture/reference docs as applicable.
- Mark complete only if the interactive, visibly credible 3D exists and works. Distinguish production-quality web presentation from still-unverified physical packaging measurements. If blocked or partial, retain stable P02 poster and explain exactly what remains. **Continue to P04 for all independent work; do not wait for a new prompt.** Do not claim visual completion merely because a model loaded.

---

# Phase P04 — catalogue, collections and product/pack details

## 7. Scope and design system continuity

Build the complete customer browsing journey from the homepage to a category, a pack or product detail. All pages should feel like Candy's same design team produced them, not a default theme applied after the homepage. Use actual P02 design tokens, shared header/footer, fonts, photography, brand art, component contracts and locale structure. Inspect the supplied reference images for collection/shop/detail/mobile designs before implementation. Record their paths and how layout hierarchy was adapted to real catalogue size; never paste reference screenshots into the app.

Deliver the following route types (names are examples, adapt to the current locale and routing structure rather than duplicate routes):

| Surface | Route intent |
|---|---|
| All products / shop | /[locale]/boutique or existing equivalent |
| Packs / coffrets | /[locale]/coffrets |
| Relevant category view | /[locale]/collections/[slug] or valid filtered catalogue routes |
| Individual product detail | /[locale]/produits/[slug] |
| Pack detail | /[locale]/coffrets/[slug] |
| Search results | existing catalogue URL with q= if useful, no separate unnecessary app |

Use stable slugs independent of raw asset folder names, and map corresponding FR/AR routes correctly. Use valid page/metadata/404 handling for known and unknown slugs. Don't create intentionally broken links or multiple nearly identical pages with no distinct purpose. Scope is browse/discovery, not order submission. If current routes differ, preserve existing stable URLs and document exact route map.

### 7.1 Shopping architecture

Use a single typed catalogue and photo registry. Include distinction product vs pack, localized title/short description, slug, category membership, media roles, verified/preview commercial fields, referenced pack composition, gift-only component and approval metadata. Use normal typed selectors for listing and detail, related item resolution, search, filters and route generation. Keep optional fields actually nullable/absent rather than fabricated values. Do not duplicate recipes/manually maintain arrays of separate fake card objects. A pack component link goes to the actual corresponding product page if available. Gift is not a clickable SKU.

Design with a future scalable but small catalogue: seven products and three packs now, not endless rows or pagination for ten items. Don't add speculative search-service integrations or global state frameworks. Use local data and concise pure utilities; allow later price, stock, cart and backend integration. Distinguish current data readiness: missing prices, actual availability and final product/pack descriptions should be clear in development docs and not invented. Do not create false limited-stock urgency or sales totals.

## 8. Shop / all-products page

Create a visually coherent, mobile-first browsing page with a clear header/title and short helpful navigation. Preserve the editorial feel from the homepage (restrained section rhythm, strong photography, type, generous spacing, deliberate crop geometry). Adapt the layout to only ten sellable concepts: clean product grid with a pack entry point, or category-separated composition if the reference supports it. Do not duplicate items to fill a grid.

- Shop discovery: natural categories for actual range, e.g. Tous / الكل, Coffrets / الباكات, Cheveux / العناية بالشعر, Corps & Hammam / الجسم والحمام. Do not force a dedicated perfume, Nila or irrelevant category. Categories reflect real membership. Be precise about a pack that includes hair and body items; show it under packs and any explicitly appropriate category without counting it twice in the same query.
- Use a shared art-directed ProductCard/PackCard contract: prominent actual photo, localized name, type only if useful, short verified description or pack contents cue, verified MAD price if available, clear descriptive link. No fake rating, offer badge, crossed-out price, net weight or quantity. Keep tap/click targets reliable; the card is a meaningful navigation surface and contains no nested incompatible controls.
- Grid images use stable aspect ratio and carefully chosen object position. Keep label recognizable and photography backgrounds integrated into the page. On hover-capable desktop, an optional subtle second-image transition may use an actual alternate shot; on mobile, primary image and name communicate everything. Avoid loading all five shots per card on first view.
- Filters: essential category/type options only, compact controls and meaningful result count. Implement functional localized filtering, reset and understandable no-result state. Sorting only if useful for this catalogue and actual data. If prices incomplete, avoid price sorting/range; don't include nonfunctional menus. Choose sensible default ordering based on editorial plan, not fake popularity.
- Search: if shared header search exists, wire to a real catalogue query with results for Arabic, French, actual names and useful known transliterations (e.g. Aker Fassi, Mchat, Sidr, Naffa, Tabrima). Normalize case, whitespace, diacritics where appropriate, without misleading synonym mappings. Preserve original display names. Search should be accessible with keyboard and work on mobile. If no shared search is needed, omit dead icon rather than create fake functionality.
- Filters/search state should be URL-addressable where practical (query params) so sharing, refresh and Back work. Keep relevant state when switching locales. Avoid hydration mismatch or overly complex filter systems. Unknown query/category should recover gracefully.
- Implement empty states, missing-image fallback and real results counts derived from data. No artificial loading spinner for synchronous local data. Mobile filters may be inline chips or a genuinely accessible sheet when justified; preserve native scrolling, label/close/focus/keyboard behavior.

## 9. Dedicated packs and collection surfaces

Candy's curated packs are the central commercial proposition, not a secondary filter. Give them an intentional discovery surface:

- Show all three real packs, each as a distinctive offer with strong actual main image, localized title and accurate short content summary. Differentiate Hammam (4 products), Mariée (5 products + included glove gift) and Rituel cheveux (3 products). If the founder has verified price, show it; otherwise no invented number.
- Build one rich composition for pack discovery (editorial lead image, supporting real images, clear routes) using actual supplied refs. Use a consistent hierarchy rather than repetitive identical hero sections. No fourth placeholder or old hypothetical Sahara/signature offer.
- Where category/collection pages make sense, use a concise category hero or editorial image with a helpful title and relevant real catalogue items. Avoid unnecessary marketing copy and duplicated blocks that don't aid customers. Body/hammam, hair, and coffrets should feel intentionally distinct using available images while sharing the same design system.
- Link product and pack details correctly from the homepage, collections and search result cards. Replace P02 temporary browse anchors with appropriate real localized links once the destination exists. Preserve intentional in-page anchor behavior where it remains useful.
- If a P03 scene link is shown on the featured pack's detail, it may link back to the single homepage experience with a valid anchor; do not mount another WebGL experience or download 3D assets on every listing/detail route.

## 10. Individual product detail page — exquisite photography, clear understanding

Build one flexible, well-composed detail template populated by each of the seven actual products. Avoid seven duplicative hand-coded pages. Inspect provided desktop/mobile detail designs.

Desktop: a strong gallery and product-information column, balanced editorial grid, generous readable typography, appropriate max-width. Mobile: ensure immediate identification and image, then useful product info and action without enormous hero height or forced horizontal overflow. Use one meaningful H1; integrate gallery, title, actual category and description in the logical reading order.

### 10.1 Real product gallery

- Use the actual available photographs, with up to five roles as defined in Section 2. The primary photo communicates the actual packaged product. The visible contents/texture image should show what the source photo genuinely depicts, without inventing ingredient facts, claims, purity or capacity. Do not use a different powder as substitute.
- Provide accessible selectable thumbnails or slide dots plus useful swipe support where appropriate. Use a stable image aspect ratio and retain entire product in key framing. Gallery controls have actual selected state, semantic labels, keyboard support and correct logical ordering in RTL. Use previous/next affordances where gallery length warrants them. No auto-advance, no invisible hover-only information, no duplicate slide pretending to be another shot.
- For enlargement, use accessible lightbox/dialog with focus trap, Escape/close, labelled images, correct controls, keyboard and touch operation, focus restoration, background scroll management and preserved image aspect. Only implement zoom when it helps inspect real details; no arbitrary aggressive magnification. If existing accessible gallery primitives exist, extend them instead of reinventing.
- For one photo, render a clean single-image layout without meaningless slider controls. For missing image, use neutral fallback with correct product title. Preserve metadata in docs, not technical debug labels on customer pages. Load primary eagerly only if it is the actual LCP candidate; defer other sizes until useful. Avoid shipping full original files unnecessarily.

### 10.2 Information and commercial state

- Product title, short founder-verified description if supplied, category, approved price in MAD/DH if provided. Existing product copy should be audited against claims. Show ingredients, usage, precautions, storage or similar sections only from approved instructions and label data; do not fabricate "natural", "organic", "traditional recipe", medical/dermatological promises or safety guidance. Where details are absent, omit these sections and document gaps for the founder.
- Useful references to the actual packs that contain the product. E.g. Naffa belongs to all three; Sidr belongs to none. Compute this relationship from canonical recipes, never invented cross-sell. Related products from legitimate same-category context only.
- Use simple, honest affordances and future shared purchase component contract. **P05 owns the cart, quantity, delivery details and COD order workflow.** If a real cart-preview feature already exists from prior authorized work, integrate it without changing scope or submitting real orders. Otherwise use a functional browse action (e.g. Découvrir les coffrets) and an honest localized availability/info state when commercial details are missing. Do not render an enabled “commander” or “ajouter au panier” button that does nothing, don't fake order confirmation, don't add fake WhatsApp contacts, and don't introduce online payment or registration.
- Provide a compact, useful reassurance about the planned cash-on-delivery mechanism only where relevant. Do not imply availability, shipping times, refunds or delivery prices not supplied. Avoid Sticky CTA that obscures contents. Reserve design space via a reusable purchase area contract for P05 rather than build an unrelated checkout.

## 11. Pack detail page — explain the ritual and what is inside

Packs warrant their own template, not just a product detail with a different title. Build each of the three from canonical recipe and actual gallery.

- Strong main closed/front or editorial pack photo, with open, top, unboxed, alternate/editorial shots if actually available. Same accessible gallery behavior as individual details. Preserve credible dimensions, traditional backgrounds, one exterior branded face, realistic loose arrangement.
- Clear H1 and short useful summary, verified price only if available, cash-on-delivery info only in context. Distinguish the gift only in the bridal pack.
- **Inside the pack / محتويات الباك:** beautiful clear composition using actual product photos or thumbnails, names, and short approved descriptions where available. Each real individual product links to its detail. Show the glove gift as an included accessory without a false dedicated product page or invented photograph. If actual box photo doesn't show all items accurately, do not mislabel; show canonical truthful list and flag the source mismatch in QA. Do not include any product not in recipe.
- Use helpful counts if appropriate (4, 5 + gift, 3); these are item counts, not unconfirmed weights/capacities. Do not invent price savings by summing unknown product prices. No "best seller", reviews, badges or false countdown.
- Use a tasteful editorial section showing the ritual's real visual context, not an unverified instructional routine. Reuse actual contents/photo roles. If no approved use instructions, leave out procedural claims rather than order the steps yourself.
- Include two relevant pack discovery links when helpful; don't overwhelm with repetitive related sections. A selected flagship pack may link to homepage's actual real-time experience after P03 has passed, alongside regular storefront navigation. If P03 partial, don't advertise a finished 3D feature.
- Same honest purchase-area boundary as individual product details; no operational checkout before P05.

## 12. Storefront system polish

### 12.1 Shared design and motion
Use shared header/footer, breadcrumb or clear back/discovery navigation, Price component and gallery primitives. If footer/contact/social/WhatsApp endpoints are not configured, omit bad links. Buttons, headings and typography match prior homepage. Prioritize semantic structure and purposeful content.

Subtle transitions on cards, tabs and gallery image changes; respect reduced motion. Do not animate all product grids on page load or hide critical information behind motion. Avoid scroll-hijack, oversized generic pill borders, unnecessary iconography, and unrelated 3D on catalog pages. Keep photographic framing, spacing and brand identity consistent.

### 12.2 Localization and responsive layout
Both FR and AR must be genuine, complete, natural localized interfaces (not partial translated copy) with page-level lang/dir, logical CSS, proper Arabic typography/line heights, mirrored navigation/filter flow and locale-specific metadata. Never mirror logo, image or Arabic packaging. Use localized prices and numerals consistently. Avoid malformed Arabic in UI. The approved product name can appear on French and Arabic interfaces; **all non-Candy packaging words remain Arabic**.

Test widths 320, 390, 768, 1024, 1440 and a wide desktop. Design mobile spacing and images, not simply shrink desktop. Avoid clipped Arabic headings, low contrast and sideways scroll. Keep keyboard focus visible, labels and controls semantic, touch targets comfortable, image alt accurate, accessible dialog behavior. Include browser back, refresh, locale switch while on detail route and deep links.

### 12.3 Data, metadata, load behavior
Generate appropriate localized titles/descriptions and social/OG images from actual approved media when available. Preserve preview traffic/indexing controls until founder authorizes launch. Canonical/alternate locale links only when correct route URLs are known; no fake live domain. Product structured data must not claim offers, ratings, stock or price without actual verified fields. Omit incomplete structured data rather than invent it. Use framework-supported responsive image sizes, reserved geometry, loading priorities, local image formats and code splitting. No shipping P03 renderer into listing/detail initial bundles. Avoid unnecessary all-route prefetching of large galleries.

Handle invalid product/pack slugs cleanly through framework not-found pages, with valid route to browse. Test no unexpected page errors or broken assets. All internal navigation targets must work. Keep public site free of dev-only labs/debug metadata.

---

# Combined quality gate and handoff

## 13. Tests and real visual evidence (mandatory)

After P03 checkpoint and P04 implementation, run final regression checks across both phases. Use the actual installed lint/typecheck/build/test commands; add focused tests using the existing test runner and browser tooling where possible. Never claim a test/FPS/score that was not measured. If a browser/GPU/tool is not available, record actual skipped tests and evidence needed.

### Data checks
- Exactly 7 canonical individual products, exactly 3 pack recipes, glove gift only in bridal, all references resolve; no perfume or old provisional packs in public data.
- Actual source registry maps all ten folders to correct records; all selected runtime URLs exist. No arbitrary generated photos, incorrect duplicate-role reporting, fake prices/claims.
- Pack scene selected key and model member IDs match exact recipe. If known asset missing, documented fallback rather than fake rendered member.
- Data readiness fields are separate; price formatting handles absent data, no invented values. Search and category filtering have accurate results in both languages, reset/empty behavior and stable deep links.

### Browser / behavior
- FR/AR homepage, shop, packs, representative category/filter, all 7 product URLs and all 3 pack URLs, missing slug.
- Homepage scene: initial poster, activation, load, closed/open/replay/close, repeated rapid input, leave/return, error/fallback/reduced motion. Verify first page request trace doesn't include avoidable 3D scene assets; listing and detail do not initiate canvas.
- Scene actual visual snapshots: pack physically fits; logo on only front, color consistency; model vs reference; readable Arabic; appropriate camera and light; mobile composition. Render representative intermediate frames, top/side fit views.
- Product/pack gallery: actual distinct shots, selection and keyboard, lightbox close/focus, swipe/mobile, missing-role and single-photo case; pack contents membership and component detail links.
- Shared navigation functional, search/filter, category link destinations, locale switching on detail, valid browse actions, no dead CTA, no order submission, no payment or unapproved contact.
- Viewports 320/390/768/1024/1440 + wide; FR/AR both; no horizontal overflow, broken images, JS errors or unreadable text; basic a11y automation if available and manual review.
- Measured actual network payload and scene asset sizes vs initial page, observed load/interaction performance; inspect render demand and teardown where possible; retain graceful fallback. Treat P02 web performance objectives as goals, not invented production metrics.
- P01 gated labs still function where enabled, P02 homepage content/hero/signature boxes intact; no unrelated regressions.

### Screenshot evidence and visual comparison

Use established artifacts path, e.g. artifacts/p03/ and artifacts/p04/. Capture and visually inspect real screenshots, not just create files. Compare with actual approved references and P02 visual baseline. Include:
1. P03 static hero and open scene, closed and opening frame, side/top, mobile and Arabic scene, fallback.
2. P04 all-products page desktop/mobile; pack landing; one actual category/filter; product detail with correct photo selected and enlarged; bridal pack detail showing all five products and gift; hair pack detail; Arabic detail and listing; empty/invalid state; any meaningful missing asset fallback if present.
3. Visual notes: exact reference paths, what differs by necessity because of 7/3 real scope, highest-impact issues fixed, any remaining issue. If visual tool cannot show captures, do not claim you inspected them.

Actual pass evidence = running page, image review and fixes, not prose about what should exist. Do not overwrite approved baselines just to make failing tests pass.

## 14. Update project docs and phase states

Update existing relevant files rather than creating conflicting documents:
- docs/PROGRESS.md: P03 and P04 separate status, commands/results/evidence and P05 dependencies.
- docs/DECISIONS.md: chosen pack, true lid design, relative scale vs measured dimensions, art direction, rendering/fallback policy, route and commercial-state decisions.
- docs/THREE_D_DIRECTION.md / 3D_ASSET_BRIEF.md: model source, asset/node inventory, geometry/texture export, storyboard, interaction states, light/camera, placement/clearance, performance budgets, known geometry/artwork limits.
- docs/ASSET_REGISTER.md / REFERENCE_MAP.md: exact source/runtime files, image role counts per real folder, excluded/missing assets, visual comparison/design references.
- docs/ARCHITECTURE.md / existing catalogue docs: source of truth, IDs and pack recipe relationships, route map, locale and loading boundaries, future purchase contract.
- A concise founder checklist of missing real prices, availability, label copy/spelling, physical dimensions and any photos/models that need correction. Keep founder approval questions limited to significant commercial/visual decisions.

Record "complete", "partial" or "blocked" independently for each phase. A beautiful static fallback does not mean P03 production 3D is complete. Actual catalogue template work can be finished with documented commercial fields pending, as long as there are no misleading purchase controls or fabricated data. No launch-ready claims without verified commercial facts.

## 15. Final execution report

Return a concise report to the founder:
1. P03 status and actual 3D implementation (which pack, why, real model/texture paths, composition, animation/control behavior, physical fit method and confirmed vs assumed dimensions, fallback).
2. P04 status and exact routes implemented; seven products/three packs; localized names and exact asset usage; which gallery shots are available/missing.
3. Visual evidence paths and highest-impact improvements compared to references.
4. Local run commands and URLs in both languages, instructions to activate scene and browse pack/product examples.
5. Real tests/build results, observed performance/download sizes, skipped checks, known bugs/limits. State if model/physical/label details remain provisional.
6. Any founder input needed (actual prices, measurements, approved names/labels, instructions, availability, approved commercial photography), and P05 readiness with integration points.
7. Suggested checkpoint commit message (do not commit, push or deploy without authorization).

**Stop after P04.** Do not implement checkout, cart persistence/quantity workflow, customer forms, order submission, WhatsApp order automation, database, admin, payment, shipment services, analytics/ad tracking or deployment. They belong to later phases or separately authorized work. Leave clean interfaces for P05, not dead controls.

**Begin now: build P03 properly, verify its visual quality, then build P04 with the same professional design attention. Deliver working code and evidence, not just instructions or a summary.**
