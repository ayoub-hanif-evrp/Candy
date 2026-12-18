# CANDY — Prompt 02 of 06
## Flagship homepage V3 — actual catalogue and existing assets — editorial art direction, real photography integration, responsive composition and cinematic staging

**Execution mode:** Cursor Agent / coding mode. Implement and visually verify this phase. Do not stop at planning. Read the entire prompt before editing. Do not start Prompt 03.

---

## 1. Assignment

Act as Candy's senior creative frontend engineer, art director and conversion-focused UX designer.

Turn the existing foundation from Prompt 01 into a visually exceptional, fully responsive flagship homepage for Candy, a contemporary Moroccan beauty brand. This is the page that establishes the standard for every later screen. A default e-commerce template, generic component library appearance, collection of disconnected cards, or a screenshot pasted into a web page is not an acceptable result.

**Design is a primary requirement.** The homepage must have a strong visual concept that remains compelling with all animation disabled. Prepare the composition for an essential, genuinely professional real-time 3D box-unboxing experience in Prompt 03. Do not substitute CSS perspective cards, floating cubes, stock animations or a crude procedural model for that future experience.

The founder is providing reference designs and a separately generated product photography library. They are the primary sources of visual inspiration. Follow the approved hierarchy, typography, photographic identity and brand direction. Build the real page in semantic HTML, responsive CSS and React, not an imitation assembled out of flattened screenshots.

**Current correction — authoritative scope (17 December 2026):** The founder has supplied the actual project asset folder names and the three pack recipes in Section 5. These override every older example catalogue, pack composition, photo manifest and proposed package measurement. This release is seven individual products, three packs, and one hammam glove included in the bridal pack only. No perfume, musk, unrelated powders or additional packs. Preserve extensibility without showing old fixtures as products. The photography already exists in the project-root assets/ directory: use it, do not generate new photographs. Packaging uses Arabic product names, with only Candy in Latin script. The website itself still supports French and Arabic.

## 2. Business and audience

Candy (candy. / كاندي) is a small family-run beauty business serving Morocco. Its products are affordable Moroccan and Saharan beauty rituals, traditional hair preparations, cosmetic oils, hammam accessories and curated beauty boxes. The founder manages technology and digital acquisition; a family partner handles sourcing, preparation, packaging and fulfillment. Low inventory and thoughtful offers matter more than a huge catalogue.

The launch concept consists of Saharan Tabrima, white Sqala, Aker Fassi scrub, Naffa hair preparation, Mchat hair preparation, natural-oil hair serum and Sidr powder. The three actual beauty packs listed in Section 5 are the signature offer. The hammam glove is included as a bridal-pack gift, not an additional standalone product.

- Main proposition: traditional beauty rituals in a modern, giftable form.
- Brand line: طقوس الجمال بطريقتك — Beauty rituals, your way.
- Creative direction: Ancient rituals. Modern attitude.
- Market: Morocco; currency MAD/DH; French and Arabic with genuine RTL support.
- Primary acquisition: mobile social-media visitors.
- Ordering: cash on delivery only, no online payments, no mandatory customer accounts.
- The homepage should make the beauty boxes desirable, communicate their contents and help visitors find the appropriate collection or offer quickly.

All reference prices, product quantities, stock, delivery times, reviews, discounts, claims and certifications are provisional unless explicitly verified in the repo. Use the reconciled typed catalogue in Section 5.2; keep provisional commercial fields clearly separate from approved live data and do not render invented amounts, stock, ratings or discounts. No unsupported cosmetic claims, fake certifications or fake social proof. No registered trademark symbol. Do not advertise the final products as commercially available until the founder supplies approved data.

## 3. Preconditions: inspect before editing

1. Read root AGENTS.md, the active .cursor/rules, prompts/01-candy-visual-foundation.md, the latest photography brief (01.5-candy-product-photography-master-prompt-v3.md) if present, docs/PRODUCT_REQUIREMENTS.md, docs/DESIGN_SYSTEM.md, docs/ARCHITECTURE.md, docs/DECISIONS.md, docs/PROGRESS.md, docs/REFERENCE_MAP.md, docs/ASSET_REGISTER.md, docs/THREE_D_DIRECTION.md and docs/3D_ASSET_BRIEF.md, where present. Adapt to actual paths. Never invent files or assume that P01 has completed successfully.
2. Inspect Git status, package scripts, existing routes, layout, locale setup, CSS tokens, component contracts, fixtures and P01 screenshots. Run the current homepage and inspect it on desktop and mobile before changing it.
3. Locate and visually inspect the source designs under designs/ or the actual reference directory (filenames may contain spaces, parentheses and inconsistent numbering). Select the strongest desktop homepage reference, strongest mobile reference, primary wordmark, simplified emblem and packaging reference. Use the existing reference map to resolve conflicts; update it with exact paths and concrete observations. If a visual tool is unavailable, report that limitation rather than claiming you viewed images.
4. Confirm a viable P01 foundation. If a small prerequisite is missing, repair the smallest dependency-compliant piece and record it. If the project is absent or P01 failed fundamentally, stop with precise commands or issues to resolve; do not create a competing application.
5. Respect approved decisions, existing package manager, lockfile and component boundaries. Do not redesign or replace the entire system. If no founder approval is recorded, treat P01's documented choices as provisional, preserve them where reasonable, and list any needed aesthetic approvals in the handoff.
6. Inspect the exact project-root assets/ folders in Section 5 and the actual images inside them. A prior IMAGE_MANIFEST.txt is optional and may describe obsolete products; reconcile it against the latest source folder and pack recipes. Update stale prototype fixtures, navigation and homepage documentation. Preserve IDs where they map to the same actual product, and preserve unrelated functionality. If an older reference contains a perfume bottle, use only its layout ideas, not its product content.
7. Write a short execution plan, then implement it. No need to request confirmation for ordinary reversible implementation choices within this scope. Never run destructive commands or overwrite input designs.

**Scope:** full homepage and its shared navigation/footer/visual components. Build both locales and all responsive states. No real checkout, live orders, admin, database, payment, courier or ad integrations. P04 will build catalogue/collection/product pages; P05 will complete cart and COD UX. Do not invent functioning routes. Link to valid sections or implemented routes only; document planned destinations and clearly mark prototype-only interactions.

## 4. Creative direction: translate the references into a real visual language

Use the approved P01 design system. If it differs from the provisional choices below, the approved brand decisions win, except where the founder’s current photography/catalogue direction explicitly changes the earlier product scope or packaging. Update the affected documentation without introducing a competing palette or second logo system.

### Core identity

- Primary wordmark: the lowercase candy. logo, with its terminal dot. Use the approved vector or existing clean provisional wordmark. An elaborate illustrated emblem is a memorable editorial asset, not a replacement for a legible masthead.
- Typical palette: berry/burgundy #781D38, warm ivory #F8F3E9, dusty rose #D58FA3, muted gold #C9AA70, espresso #35242A, with restrained warm neutrals. Use gold as decorative rather than low-contrast functional text.
- Editorial serif display typography, readable sans for functional text and excellent Arabic typography. Preserve the existing coherent font system.
- Moroccan character should come from real products, textures, gestures, materials, language and selective graphic details. Avoid turning every section into a decorative arch or zellige panel.
- Use the product imagery from the founder's reference direction: tactile powders and preparations, realistic Arabic-labelled jars, the actual serum container, cardboard beauty boxes, the bridal pack’s folded hammam glove and warm studio photography. The presentation is accessible premium with believable, commercially attainable packaging.

### Composition principles

Give the page a visible rhythm: one powerful hero, a compact collection entry point, a product-led editorial scene, then useful story and shopping content. Alternate scale, white space, image placement and color intentionally. Align primary copy and actions across sections. Use a responsive editorial grid rather than uniform dashboard-style panels. Each section must justify its existence.

No decorative numbering, invented badges, duplicated subheadings, gratuitous taglines, filler text, icon walls, massive pill buttons, excess shadows, generic gradients, exaggerated blurs or sticker-like UI clutter. A concise heading, image and meaningful action are often sufficient. Do not put lengthy text over busy photos. Avoid a repetitive pattern of identical three-card rows.

## 5. Asset engineering — make the imagery a first-class deliverable

Audit public/brand, public/images, product fixtures and the original references before creating components.

### 5.1 Integrate the actual existing photography — mandatory

The founder has already created the following folder layout at the project root. The folder names below are supplied directly by the founder; the image filenames and counts inside them have not yet been supplied. Read the real files rather than writing imports based on imagined filenames.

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

- Recursively inventory these folders (including nested folders if present). Support spaces, Unicode Arabic, actual file extensions and inconsistent downloaded filenames. Resolve paths with filesystem APIs, not shell strings that break on spaces. Ignore non-image files, duplicates, metadata, hidden caches and unrelated reference screenshots. Accept real JPG/JPEG, PNG, WebP, AVIF and other locally decodable images; report unsupported/corrupt inputs.
- Do not require the founder to rename, reorganize, redownload, or manually create a manifest. Treat assets/ as read-only source inputs. Preserve exact paths, names and files. Use any supplied manifest as a helpful hint, never as proof of presence or the authority on pack composition.
- Visually inspect the real images and classify them by actual subject, angle, packaging, labels, background and quality. If a filename is random, its parent folder gives the provisional identity; verify this visually. If a photo is ambiguous or mismatched, quarantine it in the registry as excluded, not by moving the file. Do not claim visual inspection if tooling is unavailable.
- Each individual product is intended to have five distinct photo roles: primary/catalogue, alternate angle, visible product contents or texture (e.g. actual powder or preparation), close detail, contextual/lifestyle. Each pack is intended to have five roles: closed/front, open, top, all contents/unboxed, contextual/editorial. These are logical roles, not required filenames. Classify what is actually present. A single file may be the fallback for a missing alternate, but never report one image as five distinct photos. An incomplete gallery is acceptable for P02; record specific missing roles and continue with the best real photo.
- Maintain a coherent selection from the actual library. Verify the original Candy wordmark, correctly rendered Arabic product labels, consistent containers, no additional Latin packaging words, no printed weights/capacities, realistic box proportions, and no fragrances. Check each pictured pack against the recipe in Section 5.2 before selecting its hero/open-box view. Do not digitally alter or invent a label; flag inconsistencies for the founder. A closed box can serve as a temporary poster if no accurate open view exists.
- Do not generate new images, use image-generation APIs, download third-party stock photos, hotlink, or invent files. The founder is responsible for supplying imagery. Do not generate fake substitute product photographs or use a design screenshot as a product image. Use only the founder's actual photos and approved brand artwork; if a necessary asset is missing, use a visually quiet placeholder or change the composition, then document the gap.
- Preserve the styled Moroccan backgrounds: warm and harmonious tones, traditional ceramics, woven textiles, subtle zellige, plaster, or other supplied traditional objects. Choose coherent background/color groupings from the photos and use their negative space. Do not cut out backgrounds by default, wash them out with heavy overlays or replace them with generic gradients. Maintain natural proportions; never stretch a photo. Keep Arabic labels and important box contents visible at responsive crops.
- Build a typed asset registry keyed to the actual IDs in Section 5.2 (or mapped existing stable IDs). Each record should include exact source path, runtime path, dimensions, localized alt text, role, focal point, and verification/prototype status. Produce optimized derivatives under the established public media convention, e.g. public/images/products/<stable-id>/ and public/images/packs/<stable-id>/, without duplicating or overwriting originals. Handle URL-safe runtime filenames while retaining the source mapping. Keep only the selected variants in initial page requests; never load every gallery image just to render a homepage.
- Write or update docs/ASSET_REGISTER.md with a real per-folder photo inventory, selected files, rejected files and reasons, missing roles, and actual counts. Add a deterministic local validation script/test for existing sources/runtime files, unique IDs, duplicate images, valid role assignments and valid pack references. Do not assume there are exactly 50 images: that is the target if all ten sets contain five complete photographs, not an observed count.
- For the flagship composition, compare the actual bridal, hammam and hair pack photographs. Prefer the best coherent hero among the three, with the bridal pack as a candidate for richness, not a predetermined winner. The image should feature a believable box, clear label and strong composition. Pair the selected editorial/open view with a consistent closed/front reference for P03. Never use an older hypothetical Sahara or Signature box. If no complete matching open view is available, use an accurate closed/front shot or a single-product editorial composition and record the missing reference.
- Visible product contents are useful to show texture, not to infer formulas, verified ingredients, benefits or directions. Do not infer amounts, capacities, actual physical dimensions or efficacy from generated photos. A photograph is visual concept evidence until the actual packaging and product are validated by the founder.

### 5.2 Authoritative launch catalogue and pack compositions

These are the founder's real catalogue entries and pack recipes for this phase. The commercial details (prices, availability, final formula, actual packaging dimensions, net weight and permissible claims) remain unconfirmed unless supplied in the project by the founder. Do not invent them. Use these semantic stable keys if there are no existing compatible IDs; otherwise map each to the corresponding existing ID without creating duplicate products. Store all seven products and all three packs in one typed source of truth. The folder names are integration keys, distinct from localized display names.

| Stable product key | Exact source folder under assets/ | Arabic display name | French display name (proposed) | Category |
|---|---|---|---|---|
| aker-fassi-scrub | Aker Fassi scrub | كوماج بالعكر الفاسي | Gommage à l'Aker Fassi | Body / hammam |
| hair-serum | Hair Serum | سيروم الزيوت الطبيعية | Sérum aux huiles naturelles | Hair |
| mchat | Mchat hair preparation | المشاط الهندي | Mchat indien | Hair |
| naffa | Naffa hair preparation | النفة للشعر | Naffa pour les cheveux | Hair |
| saharan-tabrima | Saharan Tabrima | التبريمة الصحراوية | Tabrima sahraouie | Body / hammam |
| sidr | Sidr powder | مسحوق السدر | Poudre de sidr | Hair / traditional powder |
| white-sqala | White Sqala | السقلة البيضاء | Sqala blanche | Body / hammam |

Arabic spelling is transcribed from the founder's supplied pack messages where available. Preserve the existing folder names exactly, and confirm the Arabic spelling against the actual packaging and founder's product list (particularly السقلة البيضاء / الصقلة البيضاء) before final catalogue sign-off. French display names are proposed translations rather than approved printed text.

**Exact pack recipes — do not substitute, add or remove components based on previous prompts or generated visuals.**

| Stable pack key | Exact source folder under assets/ | Proposed French display name | Components (in founder-supplied order) |
|---|---|---|---|
| hammam-pack | باك الحمام المغربي | Coffret Hammam marocain | saharan-tabrima (التبريمة الصحراوية), naffa (النفة للشعر), white-sqala (السقلة البيضاء), aker-fassi-scrub (كوماج بالعكر الفاسي) |
| bridal-pack | باك العروس | Coffret Mariée | saharan-tabrima, naffa, white-sqala, aker-fassi-scrub, mchat (المشاط الهندي), kessa-glove (كيس الحمام, included gift) |
| hair-care-pack | باك تساقط الشعر | Coffret Rituel cheveux | mchat, hair-serum (سيروم الزيوت الطبيعية), naffa |

Rules for pack data and public presentation:

- Hammam: exactly four individual products. No glove, serum, Sidr, black soap or added product.
- Bridal: five cosmetic products plus a hammam glove as an included gift, six physical items total. Represent the glove with an accessory component key kessa-glove and localized names; it is not a standalone saleable catalogue item and has no dedicated source folder. Do not invent a glove gallery or price. Use the actual bridal group photo if it depicts the gift accurately.
- Hair care: exactly three products, Mchat, natural-oil hair serum and Naffa. Do not substitute an older generic hair oil or add Sidr or other products. Keep the actual Arabic asset folder باك تساقط الشعر unchanged. That is the founder's supplied internal pack name; use a neutral proposed public-facing name باك العناية بالشعر / Coffret Rituel cheveux until the founder confirms the final naming and substantiates any hair-loss claim. Do not promise to treat, stop or prevent hair loss. Make this display-name decision explicit in the handoff.
- Sidr is a standalone product, not a member of any of these three packs.
- Display the pack's components from references to those canonical entries (plus glove gift), not a second manually maintained list. Use exact recipe membership for thumbnails, box content summaries, details and future cart/P03 state. A visual image showing extra or missing products must not override the recipe; record the mismatch, choose a trustworthy image and avoid misleading copy.
- Do not expose old prototype products, old collections, invented bundles, fragrances or any standalone gift/accessory in public discovery. Keep the architecture extensible without adding empty categories or fake offers.
- Prices, currency amounts, saleability and availability are separate commercial fields. Use MAD/DH when verified prices exist. If prices are absent, show the contents and browse/discovery action without invented numeric price, sale tag, discount, crossed-out price, stock count or order CTA. Leave unconfirmed weights/capacities off the site and packaging imagery. Clear preview state, no live purchasing in P02.

### 5.3 Image quality and optimization

- Build a named asset map for hero poster, hero detail shots, category tiles, box imagery, ritual textures, individual product photos and brand emblem. Record role, source, dimensions, aspect ratios, local path, approval status and replacement requirements in docs/ASSET_REGISTER.md.
- Prefer supplied standalone product photography and approved assets. If a reference is a generated concept image, only use a clean product-only crop if founder-provided and appropriate for prototype use; never crop UI copy, fabricated claims or malformed typography into product imagery. Never use the entire reference design as page content.
- Do not generate or download product photos in Cursor. The source images are already in assets/. If a particular shot is absent or incompatible, record an exact shot request for the founder and proceed with a faithful available image or a clearly documented neutral fallback. Do not claim final product photography has been produced when it has not.
- The key visual target is a believable Candy box photographed in an ivory or warm rose studio environment: clear brand print, dimensional packaging, visible individual products, subtle tactile details and soft controlled shadows. Do not use overly expensive bespoke containers if these contradict the physical business's intended packaging.
- Write docs/HOMEPAGE_ASSET_BRIEF.md with creative notes for missing hero/product shots, the intended crop at desktop/mobile, negative space, background color, product orientations, image dimensions, and prompt-ready descriptions for a future photographer or image agent. Include closed and open box views matched in perspective to the future 3D scene.
- Use local optimized WebP/AVIF for photographs where supported; use suitable SVG for approved brand marks and small vector elements, not as a substitute for product photography. Preserve source files and document any asset conversion. Use next/image with correct sizes and reserved geometry, or equivalent optimized framework mechanisms. Prioritize only the actual LCP candidate, avoid eager loading the entire page.
- Use stable asset keys and graceful fallbacks. A missing image must not break page layout, and placeholder imagery must be clearly identified in preview documentation. No broken URLs, giant uncontrolled originals shipped to mobile, or externally hosted assets without approval.

## 6. Implement the complete responsive homepage

The exact art direction should be selected from the actual designs. The following is the preferred hierarchy; adjust section placement if the reference composition is stronger, but preserve the customer's logical journey. Implement sections as focused, reusable components, not a single giant JSX file.

### 6.1 Header and navigation

- Slim optional announcement: Paiement à la livraison / الدفع عند الاستلام. Do not state free delivery or express time unless verified.
- Balanced, visually calm masthead with wordmark, category navigation, locale switch and shopping bag entry.
- Key navigation labels: Coffrets / الباكات, Hammam / الحمام المغربي, Corps / العناية بالجسم, Cheveux / العناية بالشعر. Keep mobile navigation concise. Use hair and body category destinations for the actual products; do not invent dedicated empty subcategories. No fragrance menu.
- Use an accessible mobile menu that closes by Escape, outside click when appropriate, selection and explicit close; manage focus correctly. Logical order in RTL, actual touch targets near 44px.
- Header should not occupy excessive mobile height. A restrained sticky treatment is acceptable if it does not cover hero copy, fragment anchors or mobile browser controls.
- Search/cart icons should perform honest prototype actions (e.g. open an existing preview drawer or link to a valid existing surface). If their corresponding feature is not built, omit or clearly mark the function rather than create a dead control. Do not implement fake orders, and do not introduce a payment icon or mandatory sign-in.

### 6.2 Hero — the flagship composition

Create the most visually important section on the site. Match the selected reference's split or editorial composition, adapting naturally to responsive constraints. Use one principal image/material scene, one clear headline and one commercially meaningful primary CTA.

Suggested French copy, subject to existing approved messaging:
- H1: Vos rituels. À votre façon.
- Supporting sentence: Des rituels de beauté marocains, réunis dans des coffrets à découvrir.
- Primary action: Découvrir les coffrets.
- Optional secondary action: Explorer nos rituels.

Arabic should be translated for natural reading, not literally word-for-word; preserve طقوس الجمال بطريقتك as the central Arabic line if appropriate.

The image composition should feature the selected actual Candy pack and its own components, consistent with the packaging references. Use one strong crop with generous negative space rather than a collage of unrelated images. Keep the text in real HTML and legible at all widths. On desktop, design for a balanced two-column arrangement with the image/scene as the visual anchor. On mobile, choose the order of headline and image based on the supplied reference and actual readability; avoid a huge hero that hides the primary CTA beyond a reasonable first scroll.

**The hero must be built to accept the future real 3D scene.** See section 7. P02's visual poster is an intentional still-frame composition, not a claim that the production 3D feature exists.

### 6.3 Discover the collections

Create visually attractive entry points to the actual collections:

- Hammam / الحمام المغربي — the actual hammam pack
- Mariée / العروس — the actual bridal pack
- Cheveux / العناية بالشعر — the actual hair care pack

Optional category links for individual hair or body products may lead to the relevant product section. Do not invent an additional pack to fill a fourth tile. If the visual reference expects four tiles, restructure the grid to suit three real offers, or use a separate clearly labelled individual-product entry only if it improves navigation.

Use photographic category tiles with consistent crop geometry but distinct material/color accents. Keep names visible and interactive without relying on hover. A compact horizontal carousel may be suitable on mobile only if it has visible affordances and keyboard/touch support; otherwise prefer a clean two-column grid. No auto-advancing carousel. Use existing valid anchors/links until P04 routes exist.

### 6.4 Signature boxes — main commercial section

Show all three actual packs from Section 5.2: Hammam, Mariée and Rituel cheveux. Feature the visually strongest pack in a larger editorial treatment if helpful, and integrate the other two as complementary offers. Use a distinctive hierarchy without hiding the actual recipes. No placeholder fourth/fifth bundle. Treat them as desirable rituals rather than ordinary thumbnails. Use matching real pack images and component summaries from canonical data.

- Product-only imagery with a consistent aspect ratio, clearly rendered names, concise accurate contents summary and founder-supplied price only when available.
- Use the reconciled localized catalogue; display approved price via the shared Price component, otherwise omit numeric prices. Do not invent discount anchors, scarcity or customer review counts.
- Show the difference between the four-product hammam ritual, five-product bridal ritual with glove gift, and three-product hair-care ritual. Do not miscount or add items.
- Use restrained hover image changes or subtle elevation, no aggressive perspective transforms on text. Mobile gets the same information without hover.
- If details/ordering are not implemented yet, provide a clear non-commercial preview interaction or valid anchor that shows available fixture details. Do not imply that order submission is available.

### 6.5 Signature unboxing editorial section

Introduce a distinct, generous section that communicates the pleasure of opening a Candy box. Show an open box with its contents and a short invitation such as Découvrir le rituel. Use a poster paired with editorial text and a meaningful CTA.

This is the candidate secondary placement for the P03 scene if the hero composition cannot support it beautifully. Choose one primary real-time scene placement for later—hero OR dedicated unboxing section—and document the choice. Do not render two independent WebGL scenes. The other section should use a static editorial asset derived from the same visual universe.

### 6.6 Everyday traditional beauty

Create a compact section showing an art-directed selection of the seven actual individual products in Section 5.2; make the full range discoverable within valid homepage anchors or existing catalogue surfaces. Keep this secondary to packs. Use shared ProductCard contracts, but adapt the composition to Candy, not generic catalogue tiles. Sidr is standalone. The kessa glove is a bridal-pack gift only. Do not label anything best-selling without verified sales.

### 6.7 Brand story and useful reassurance

Add a short editorial brand section: traditional rituals, thoughtful selection and modern presentation. Use the approved secondary illustration or product textures tastefully. Do not imply a family manufacturing history, certified organic ingredients, lab testing or guaranteed outcomes that have not been confirmed.

Use a compact reassurance strip for actual commercial mechanisms: COD, customer support, delivery information where available. Show a real contact method only if the founder has configured it. An unconfigured WhatsApp number must not open an invented recipient; omit the control or make its preview state explicit.

A modest FAQ can answer real topics such as how cash-on-delivery ordering works (proposed workflow), what is inside a box, and how delivery information will be presented. Link to a policy route only if it exists. Do not deploy mock legal policies or factual delivery guarantees.

### 6.8 Footer

Provide a cohesive branded footer with valid navigation, locale switch and actual contact/social destinations if supplied. Leave unavailable links out rather than use broken '#', fake handles or invented contact details. The logo, source assets, and real policy/contact information remain subject to founder approval.

## 7. Essential professional 3D staging — integrate the architecture now

P03 will deliver genuine cinematic 3D. P02 must make that experience possible without rebuilding the homepage composition.

Review the P01 scene lab and asset contract. Preserve its functionality, isolation and fallback mechanisms. Consolidate a production-facing **scene slot** (e.g. HeroExperience / BoxExperienceShell) with a stable aspect ratio, responsive sizing, static poster, safe descriptive alt text and explicit loading/error/reduced-motion states. Use compatible existing naming and APIs; don't create parallel versions of the same shell.

Requirements:

1. **Composition contract:** define the box/product subject's expected screen bounds, hero text safe area, camera target/angle, aspect ratio, background blend, shadow direction and color temperature. Provide desktop and mobile compositions; specify what happens at narrow widths and wide screens. The static poster should frame the same subject from the expected 3D initial camera.
2. **Interaction contract:** closed box → intentional open action → reveal → optional exploration → replay/close. Define where DOM CTA and scene controls will sit; all product text and commercial actions stay outside Canvas. Interaction should be accessible by keyboard and touch, and must not take over normal page scrolling.
3. **Rendering contract:** leave the homepage poster-only by default during this phase. Preserve deferred client-only loading boundary for P03. Do not make Three.js, WebGL, HDRIs or large GLB downloads part of the initial page bundle. If exposing the P01 scene through a development-only flag for alignment, ensure it is not present in the normal production page and cannot be mistaken for final artwork.
4. **Fallback:** same content, layout and main action when graphics are unavailable, motion is reduced, device is slow, or network fails. No layout shift when swapping poster with canvas later. No blocking preloader.
5. **Creative continuity:** use the poster and design plane to stage a premium visual transition in P03: controlled lighting, realistic cardboard folds/thickness, Arabic label textures, physically plausible cosmetic jar and serum-container materials, physically plausible hinge, considered camera choreography, controlled shadows, no gaming aesthetic, cheap spinning, excessive glow or gratuitous particles.
6. Update docs/THREE_D_DIRECTION.md with a selected scene location and screenshots, camera/framing and responsive decisions, proposed sequence, an estimated shot/timing storyboard (e.g. establish closed box, deliberate opening, product reveal, settle, user interaction), and exact required assets, model slots and handoff constraints. Update the Blender brief with physical packaging references and missing measurements. Timing is a creative starting point, not a hardcoded performance result.

### 7.1 Match the actual physical packaging and selected pack

Derive the future P03 experience from the selected actual pack photographs in assets/, its actual recipe from Section 5.2, and the official brand artwork. Do not reuse older speculative box dimensions, container capacities or fictional pack contents. No confirmed physical measurements have been supplied with this revision. Document estimated relative geometry as provisional and ask for real external/internal box dimensions, lid/hinge construction, actual container footprints and height, and folded glove dimensions (where relevant) before final production modelling. Do not present any inferred dimensions as factual or rely on pixels alone for physical scale.

- Choose the single branded exterior face (the front designated by the founder) from the actual box photo. All remaining exterior faces are one unified plain matte color. No additional logos, Arabic text, decorative borders or extra printed labels on those faces. If the photograph conflicts with this constraint, flag it for replacement rather than invent a new packaging design.
- Match the actual product containers, their background, label orientation and realistic materials. Use the approved Candy artwork; product names in Arabic, Candy the only Latin word on packaging, no weights/capacities printed in this concept.
- The selected box must physically accommodate exactly its listed contents when closed. For the hammam pack, model its four products; for the bridal pack, its five products and folded glove gift; for the hair-care pack, Mchat, Naffa and the actual serum vessel. Do not assume every product is a cylindrical jar: refer to its actual photographs. Preserve real relative sizes, check interior dimensions and vertical lid clearance, avoid collisions, and keep any differently shaped serum container supported. The same product should have consistent geometry regardless of which pack it appears in.
- Stage loose, natural, slightly staggered packing, inspired by the supplied unboxing references. No perfectly symmetric grid, rigid molded organizer, implausibly floating products or lid intersecting containers. Contents should be physically supported. Use actual folded accessory and placement concept only in the bridal pack.
- Choose one scene candidate based on photo quality, visual strength, accurate recipe and plausible proportions. Save exact chosen closed and open reference filenames and matching individual product files. If none is adequate, use the best truthful static poster for P02 and request the missing reference, rather than inventing a finished 3D scene.
- Define provisional scale/relative width, depth and height, camera alignment, matte exterior color, background palette and selected traditional details, material reference crops, product layout, collision/clearance checks, lid pivot, light/shadow direction and poster framing in docs/THREE_D_DIRECTION.md and the existing Blender/model asset brief. Make the model brief explicitly distinguish measured values from assumed ones.
- Preserve the P01 technical lab as evidence of the rendering architecture. Do not retain fragrance models or fictional pack geometry in the public scene slot; don't conflate the lab with the production artwork. P03 will implement the polished real-time scene with physically plausible packaging and deliberate cinematic direction. No CSS perspective or image-warp pseudo-3D.

**Do not attempt to finish production 3D early.** P01's functional technical spike is not art-directed production artwork. P03 must have room to engineer the high-fidelity experience properly.

## 8. Motion and interaction

Use Motion if already available and justified, otherwise CSS for lightweight effects. No additional animation library purely for minor interactions. Keep Next.js Server Components as default; isolate interactive client components.

- Restrained entrance treatment for image and typography; never hide initial critical text behind slow animations.
- Carefully eased hover/focus states, accessible menu and optional subtle product image transitions.
- Optional intersection-triggered reveal for genuinely editorial secondary sections, not for every heading.
- Avoid scroll hijacking, automatic scrolling, infinite animations, parallax on mobile, animation-dependent content, excessive transitions or interfering with native scroll.
- Respect prefers-reduced-motion at CSS and JS levels; content is instantly visible in the reduced state. Use transform/opacity where reasonable; avoid forced layout and long main-thread tasks.
- Document the proposed P03 motion language (durations, easing, camera pacing) without importing GSAP or production scene dependencies into all pages.

## 9. Responsive and bilingual engineering

Implement genuine layout adaptations, not just shrinking the desktop design.

- Verify widths 320, 390, 768, 1024 and 1440 CSS pixels; also check a wide desktop. Use fluid clamp-based sizes, sensible image crops and logical CSS properties.
- Arabic: correct document lang="ar" and dir="rtl"; mirrored semantic navigation and grids, intentional image orientation where appropriate, proper Arabic shaping and line height. Do not apply Latin letter spacing to Arabic. Never mirror the Candy wordmark or product labels.
- Maintain price readability and localized formatting. Avoid hard-coded text duplicated across components; use existing locale/translation system with consistent keys. No awkward mixed French/Arabic sentences except deliberate brand devices.
- Use native landmarks, a single meaningful H1, sensible heading order, labelled controls, visible focus and adequate contrast. Test keyboard, touch and text zoom. Decorative images should have appropriate empty alt; informative product imagery needs meaningful description.

## 10. Engineering scope and implementation standards

Extend the P01 application rather than rebuilding it. Keep one source of truth for palette, type, spacing, localized product fixtures and media assets.

Suggested component decomposition (adapt to actual codebase):

- HomePage (server composition)
- SiteHeader / MobileNav / SiteFooter
- HeroEditorial + client-safe BoxExperienceShell
- CollectionGrid
- SignatureBoxShowcase
- UnboxingEditorial
- ProductSelection
- BrandStory
- ReassuranceStrip / FAQ

Keep server/client boundaries clear. Use typed props, stable component contracts for P04/P05, semantic links vs buttons, and existing reusable UI primitives, styled to Candy's identity. No global client wrapper for the whole site. Keep public routes simple and indexable. Do not add backend persistence or track real customers. Avoid overengineering and speculative dependencies.

Use locale-aware page metadata and appropriate social image only if available. Use preview-safe indexing controls until production data and deployment are ready. Never fabricate structured data for ratings, availability or sales. Keep dev labs private under the existing production guard.

## 11. Visual quality gate: inspect, compare, improve

Run the application and actually inspect rendered pages. A successful compile is not proof of visual quality.

### Browser evidence

Capture before/after full-page screenshots at desktop 1440x900, tablet 768x1024 and mobile 390x844, plus Arabic desktop/mobile. Capture a 320px check, mobile menu open, hero first viewport, signature boxes and unboxing section details. Record file paths in artifacts/p02/ (or established artifact convention). Keep reference originals untouched.

Use available browser/screenshot/image inspection tools to review actual captures alongside the chosen design references. Identify and fix at least the highest-impact real discrepancies discovered. Do not claim visual review if the environment cannot display images. Do not require pixel identity with generated concept images; compare hierarchy, composition, typography, colors, relative spacing, asset fidelity, and mobile usability.

### Specific review questions

- Would the first screen immediately look like Candy, rather than a generic cosmetic shop?
- Is the logo crisp and clearly legible without overusing the detailed emblem?
- Is the hero visually compelling with animation disabled?
- Are beauty boxes obviously the main offer? Is the primary action easy to find?
- Do photos belong to one coherent product world? Are their crops intentional?
- Is the section rhythm editorial rather than repetitive grids?
- Does mobile feel deliberately composed and usable at narrow widths?
- Is Arabic genuinely beautiful and correctly mirrored?
- Is the planned 3D placement large enough for a believable box, yet distinct from readable text and controls?
- Is every piece of visible copy useful, accurate and non-repetitive?
- Are there any fake claims, broken links, awkward overflow, inconsistent buttons or unnecessary decorations?

### Automated validation

Run existing scripts and adapt tests to the implemented page. Include lint, strict typecheck, production build and Playwright browser checks where available:

- FR and AR root/localized homepage, lang/dir, locale switch.
- Navigation/menu open/close/focus behavior and usable buttons/links; no broken internal navigation.
- Hero CTA reaches the signature collection/box section or a valid route; respects reduced motion.
- All seven canonical product records and all three pack recipes present, correct component membership (including bridal gift only), approved price rendering when supplied, no misleading live order form.
- Asset-registry validation, missing-role fallback, correct mapping of all ten actual asset folders to records, valid pack membership, no obsolete product or fragrance links, labels or images rendered on the public homepage.
- Visual inspection of Arabic packaging text and realistic box proportions, and confirm no duplicate or wrong image mapping. Do not infer exact physical size from pixels alone.
- No horizontal overflow at 320/390/768/1024/1440 widths; no unexpected page errors or broken images.
- Verify the public homepage does not request Three.js/GLB/HDRI resources on initial load; document inspection method and any caveats.
- Reduced-motion screenshots and readable content.
- P01 design lab and functional 3D lab still work where enabled, and are still gated by default in production.
- Accessibility automated checks if available plus manual assessment.
- Create deterministic candidate screenshot baselines using stable fonts, viewport, locale and fixed fixtures. Do not update already-approved snapshots merely to make a test pass. Canvas pixel differences between GPU environments should not be treated as universal goldens.

Measure what can actually be measured in the environment (network payload, bundle/report, local performance traces). Treat LCP <= 2.5 seconds, INP <= 200 ms and CLS <= 0.1 as field objectives, not promises of results from one local test. Never invent Lighthouse scores or FPS. If a tool or browser is unavailable, report exactly which checks were not completed.

## 12. Definition of done

- [ ] Existing P01 foundation inspected and retained; unnecessary refactors avoided.
- [ ] Actual reference designs inspected, selected paths and decisions recorded.
- [ ] Complete, art-directed responsive homepage implemented in FR and AR.
- [ ] Shared navigation, collection and product presentation work with real buttons/links and clear prototype states.
- [ ] Brand assets and existing product images are coherent, optimized and honestly classified; missing media brief exists.
- [ ] Seven individual products and exactly three founder-supplied pack recipes reconciled with the ten source folders; bridal glove is a gift-only component. Five-role photo registry covers real available files, with honest counts/missing roles, original inputs untouched, no fabricated prices, availability, quantities, other packs, or fragrance items.
- [ ] Arabic-label packaging preserved, traditional backgrounds used intentionally, and selected 3D poster matches the single-branded-face physical box requirements.
- [ ] One professional 3D scene location selected, poster/scene shell implemented, camera/framing and storyboard documented.
- [ ] P01 real-time 3D technical lab remains functional and isolated; no public eager GPU loading.
- [ ] Motion is subtle, accessible and respects reduced-motion preference.
- [ ] Browser screenshots generated and visually reviewed where possible; issues fixed or specifically documented.
- [ ] Lint/typecheck/build/relevant browser tests actually run; evidence and skipped reasons recorded.
- [ ] docs/PROGRESS.md, docs/DECISIONS.md, docs/REFERENCE_MAP.md, docs/ASSET_REGISTER.md and relevant design/3D docs reflect reality.
- [ ] No online payment, real customer data collection, live order submission, database, fake commercial facts or unauthorized deployment added.

If an essential requirement cannot be met, mark P02 partial rather than declare completion. Do not proceed to P03.

## 13. Founder handoff

Return a concise implementation report:

1. **Status** — complete / partial / blocked and why.
2. **What changed** — routes, major components and docs.
3. **Visual decisions** — exact reference images and actual source photography paths used, homepage hierarchy, typography, imagery and responsive choices. Identify actual folder-by-folder image counts, selected photo roles, rejected or ambiguous images, missing assets and mapping changes; show the seven products and three pack recipes used.
4. **Preview commands** — actual local commands and URLs, including both locales.
5. **Evidence** — actual screenshot paths and the major visual issues fixed.
6. **Validation** — commands/results, measured performance observations, skipped checks and remaining bugs.
7. **P03 handoff** — selected hero/scene slot, camera and poster matching decisions, source box/product photographs, provisional relative dimensions, single-sided branding, naturally packed components, 3D asset requirements, any missing models or tooling, and confirmation that the production scene has not yet been implemented.
8. **Founder decisions** — only genuinely consequential approvals: packaging/recipe discrepancies, Arabic spelling, the proposed neutral public hair-care-pack name, actual prices and physical measurements still needed, and the selected visual direction. No giant questionnaire.

Do not silently commit, push or deploy. Offer a checkpoint commit message, e.g. feat: build Candy flagship editorial homepage. Stop and wait for Prompt 03.

**Begin now. Build the homepage with the same care a professional beauty-brand creative team would apply to its flagship digital experience.**
