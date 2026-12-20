# Candy 08 — Build the admin dashboard and make the catalog editable

Work in the existing Candy repository as the designer and full-stack engineer. Implement this brief in the current application. Carry the work through migrations, UI, storefront integration, browser review and tests. Start with a short checklist, then execute it. Keep the work in reviewable stages and continue through all stages. Preserve uncommitted changes. Do not deploy, modify a live database, send customer messages or submit a real order.

## What success looks like

A family member using a phone can create a category, add a product in French and Arabic, upload five photos, choose the cover, enter a price in DH and initial stock, preview both languages, and publish it. The product appears in the selected category, search and storefront without a file edit, build or restart. The same person can add it to a coffret, confirm a cash-on-delivery order, prepare it and reconcile the payment.

Keep Next.js App Router, Prisma, Auth.js, next-intl, Tailwind, Lucide, the existing admin routes, French and Arabic, guest checkout and cash on delivery. No 3D. No subscription services required for local use. Preserve the official Candy wordmark, woven panier and illustrated WhatsApp girl exactly.

## 1. Inspect and protect existing data first

Baseline reviewed on main at 3ef8033. Inspect local changes since then. Read project instructions, docs/DECISIONS.md, docs/PROGRESS.md, package.json and the following.

- prisma/schema.prisma, prisma/seed.ts and migration history
- src/app/[locale]/admin including layout, actions, catalogue, orders, stock and settings
- src/components/admin/AdminNav.tsx, src/lib/admin/authz.ts and existing session setup
- src/lib/catalogue.ts, src/fixtures/catalogue.ts, product-detail.ts and site-media.ts
- src/lib/commerce including catalogue-commercial, storefront-offer, quote, order submission, inventory and order-transitions
- Locale layout, cart provider, boutique, collections, product and pack routes, site navigation and homepage selectors
- Existing tests and artifacts/pdp-fit and artifacts/pdp-premium screenshots

Before touching the data, isolate development and test databases. Make a restorable backup of any populated local database and media, verify a restore into a disposable database and record the rollback commands. Use an empty database or sanitized copy for tests and demos. Never commit backups, passwords, customer details or private screenshots.

**Fix seed safety before running any seed.** The current live-mode seed can overwrite on-hand stock with 25, change zone fees, change contact settings and set privacy approval. Split demo fixtures from safe bootstrap. Demo prices, stock and test approvals belong only in isolated test data. Bootstrap must be create-only, default new stock to zero and never approve privacy automatically. A rerun must preserve manually edited records, prices, reservations, settings and order history. Guard against test data becoming live just by switching an environment variable. No reset, force push, dropping existing data or silent replacement.

## 2. Design the admin around daily work

Use the existing /fr/admin and /ar/admin. Keep public shopping chrome out of admin. Build a scoped admin layout with a collapsible 232px desktop sidebar, a 64px top bar and a responsive content area. On phones use a drawer and compact action bar. Mirror the admin naturally for Arabic. Translate every label, status, empty state, validation message and confirmation. Replace current raw English enum strings.

Use this desktop composition as the visual target. All numbers and rows must come from the database.

    candy.     Administration    |  Search orders, products, SKU       FR/AR    Account
    -------------------------------------------------------------------------------
    Aujourd’hui                  |  Aujourd’hui       [Period]          [+ Créer]
    Commandes                    |  --------------------------------------------------
    Catalogue                    |  À confirmer | À préparer | Stock bas | COD à recevoir
      Produits                   |  --------------------------------------------------
      Catégories                 |  Commandes à traiter             | Actions rapides
      Coffrets                   |  Reference   City   DH   Action  | Ajouter un produit
      Médiathèque                |  ...                             | Entrée de stock
    Stock                        |  ...                             | Créer un coffret
    Livraison et encaissements   |  --------------------------------------------------
    Boutique                     |  Livraisons sur 7/30 jours       | Alertes de stock
    Réglages                     |  --------------------------------------------------
    Voir la boutique             |  Recent changes and who made them

**Visual direction.** A calm, precise Candy workspace. Use warm ivory #FAF6EF, white working surfaces, espresso #2F201E, burgundy #761C38 for selection and primary actions, soft borders #E7DED4. Reserve gold for small accents. Use Cormorant Garamond sparingly for page titles, Inter for data and forms, Cairo for Arabic. Keep numeric columns aligned with tabular figures. Use 14–16px readable body text, 8px spacing increments, 8–12px radii, restrained shadows, 18–20px line icons and visible focus. Give statuses a text label and subtle color. Keep each page focused on one primary action. No oversized decorative charts, fake percentages, crowded gradients or nonfunctional controls.

**Daily priorities.** Make each metric open the filtered work queue. Show exact definitions. Pending confirmation and preparation are current backlogs. Stock alerts use on-hand minus reserved. Separate delivered order value, courier-reported cash, actual remittances, fees and discrepancies. Never label pending orders as earned revenue. Separate test and live data, display mode prominently and use Africa/Casablanca for day boundaries. Include a useful empty state and plain-language chart summary. Prioritize pending orders over charts on phones.

**Interaction quality.** Search by reference, name, phone or SKU as appropriate to permissions. Persist filters, sorting, pagination and selected tab in the URL. Use compact rows on desktop and readable cards on mobile. Preserve list position after editing. Include loading, failure, retry, empty, validation, saving and success states. Confirm destructive actions with affected records shown. Guard unsaved changes. Keep advanced fields collapsed by default.

## 3. Make everyday editing easy

### Produits

Build a searchable, paginated list with photo, localized name, SKU, categories, price, available stock, status and last update. Filter missing images, missing translation, low stock, drafts, published and archived. Support quick price edit, duplicate as draft with fresh identity and no copied stock, archive, restore, bulk categorization and publication with per-row validation. Do not expose raw centimes or internal IDs as the primary interface.

Create an editor with four clear tabs and a sticky action row for Enregistrer le brouillon, Aperçu and Publier. Show an actual storefront preview and publication checklist on desktop, a preview tab on mobile.

1. **Informations** — SKU, auto-generated editable slug, primary and supplementary categories, French and Arabic names, short description, full details, optional texture, composition and usage. Support inline category creation without discarding the form. Link validation errors to the exact field and language.
2. **Photos** — multi-upload from phone or desktop, choose from library, drag to reorder or use accessible move buttons, select cover and optional hover image, assign gallery roles, set focus point and FR/AR alt text. Show upload progress, individual retry and actual card/detail crops. Support single-image products and five or more distinct photos.
3. **Prix et stock** — accept 95,50 or 95.50 DH and save exactly 9550 integer centimes. Validate range and precision on the server. Show available, reserved and on-hand separately. Record opening stock and adjustments as movements with reasons. Editing a product must never reset stock.
4. **Présentation** — visibility, orderability, featured placement, complementary products, optional story photo, localized SEO title and description, public link and preview.

Allow incomplete drafts. Protect previews with admin authorization and exclude them from indexing and shared public caches. Show incomplete fields before publishing. Require both localized names, active category, usable cover and valid slug for newly published products. Require approved price and valid inventory setup before enabling purchase. Allow a published unavailable item with an honest status. Keep live content unchanged while editing its draft until explicitly published. Detect competing edits and offer reload/review instead of silent overwrite.

### Catégories, collections and homepage

Allow create, rename, reorder, hide, archive, restore and reassign. Include FR/AR labels, slug, description, cover, display order, navigation visibility and product count. Support products in multiple categories. Use curated collections for campaigns such as Mariée with an optional featured pack and ordered items. Preserve existing collection URLs. A category must work without a pack. Before removing a category, show impact and require reassignment where needed.

In Boutique, let an admin select the hero image, localized heading and CTA target, featured categories, featured products, packs and section order. Use bounded sections with live desktop/mobile previews. Populate filters and navigation from active data, with an overflow menu for many categories. Keep stable brand icons outside the catalog editor.

### Coffrets

Create a visual pack builder with searchable product thumbnails. Add, reorder and remove items, change quantities and mark gifts, including inventory-only accessories such as the kessa glove. Give each pack its own price, gallery, translations, preview and publication state. Show total pieces, an itemized preview and the limiting stock item. Disallow empty recipes, circular nesting, invalid quantities and broken references. Calculate complete boxes from the scarcest required component, including gifts. Aggregate repeated components before dividing available stock by required quantities. Recheck demand across the entire cart.

### Médiathèque

Show an image grid with search, linked/unlinked filters, usage counts, dimensions, reuse and replacement. Distinguish detaching an image from permanently deleting the asset. Block deletion while referenced by published content, drafts or protected history. Make replacement scope explicit.

Use a storage adapter with durable local storage outside the source/build tree for development and configurable persistent volume or object storage for production. Keep object keys, metadata and relationships in Prisma. Never require a Git commit or redeploy to add a photo. Keep existing bundled images readable during migration. Authorize uploads, enforce file and pixel limits, validate actual file content, decode and re-encode allowed JPEG/PNG/WebP files, normalize orientation, strip metadata, generate safe unique keys and responsive derivatives. Reject unsupported files gracefully. Handle partial failures and clean up orphan uploads safely. No public writes or customer access to private drafts.

## 4. Build a dependable relational catalog

Keep Prisma and the existing SQLite provider for this implementation and local migration. Document the actual hosting requirements for persistent storage and backups. If the deployment is ephemeral or uses multiple application instances, provide a separate tested path to managed PostgreSQL and persistent object storage before live use. Do not change the provider blindly or require a paid service.

Design additive migrations with foreign keys, unique constraints, indexed joins, validated enums and timestamps. Adapt naming to the project. Cover these relationships.

- A stable catalog identity for each product and pack. Retain existing string IDs and slugs. Use a separate SKU, lifecycle, version and audit timestamps. Preserve CatalogueCommercial as the single source of approved prices and orderability or migrate it losslessly into one authoritative model. Avoid conflicting publication flags.
- Versioned content with FR/AR translations, ordered media and draft/published revisions. Keep presentation changes separate from live inventory. Store historical slug aliases with collision checks and redirects.
- Categories, translations and an ordered item-category join with a primary designation. Collections with translations, cover, optional featured pack and ordered entries. Store featured and related-item relationships explicitly.
- MediaAsset and ordered links with role, alt text and focal point. Reuse a single asset on multiple items. Enforce one cover per published gallery. Store the original key, dimensions, format, byte size and generated variants.
- Stock units for standalone products and accessories. Pack components link a revision to stock units with positive integer quantity, position and gift flag. Keep stock movements append-only. Preserve delivery zones, admin users, order lines, history and COD records. Restrict deletion of referenced rows. Add an audit log for sensitive edits with actor, time and changed fields. Exclude secrets and unnecessary customer information.
- Add indexes for slugs, SKU, joins, status, publication, order date and common filters. Paginate large lists, batch related reads and avoid a query per row.

Write a dry-run and repeatable import from current fixtures and media. Migrate all seven products, three boxes, the glove, categories, collections, localized details, galleries, related products, homepage selections and commercial links. Preserve current IDs, URLs, existing edits, reservations and active orders. Report missing files or conflicts. Keep the old source available as a migration input. A second import must create zero duplicates and overwrite no admin edits. Reconcile counts, associations, stock and order totals before switching reads. Document rollback and verify it on a copy.

## 5. Completely disconnect runtime catalog data from source files

Replace synchronous fixture reads behind src/lib/catalogue.ts with server-side database queries and typed results. Audit every caller. The following must be data-driven.

- HomePreview currently names featured IDs and pack counts manually. SiteHeader, CatalogueToolbar, ProductSelection, boutique filters, HeaderSearch and collections have fixed assumptions. Remove named-item branches, hardcoded filter unions, count messages and slug-specific logic.
- Replace product-detail, site-media and category-to-banner mappings with editable records. Derive pack counts, related products, included products, categories, SEO and availability from the same published data. Keep UI translations in next-intl. Move commercial content into the database.
- Ensure new slugs work immediately, including metadata, direct links and both languages. Preserve true HTTP 404 for missing, archived and unpublished items. Existing docs describe a loading boundary that caused HTTP 200 on missing slugs. Test status codes before introducing any new loading boundary.
- Apply visibility rules to storefront lists, search, suggestions, filters, cards, related sections, sitemaps and detail routes. Hiding a price alone does not unpublish an item. Invalidate affected pages in both languages after publishing and commercial changes.
- Update the locale layout's cart knownIds, cart hydration, quote, submit, stock validation and order processing. A newly published item must survive add-to-cart, refresh and checkout. A stale cart should explain unavailable items and price changes. Revalidate on the server. Keep all existing disabled/test/live order-mode rules.
- Fixture data may remain in isolated tests and migration scripts only. Demonstrate that a completely new kind of category and an eighth product work without adding a TypeScript union member or editing a JSON file.

## 6. Orders, stock and cash on delivery

Build a working order queue with search, status/date/city filters, actionable counts, pagination beyond the current 50-row limit and access to order details. Show localized status names, items with ordered quantities, included gifts, address, shipping, totals, history, notes, courier reference and next valid actions. Provide printable packing slips and a customer contact link. Never send messages automatically.

Preserve existing order states. Pending orders do not reserve. Confirmation reserves all units atomically. Cancellation releases applicable reservations. Dispatch consumes reserved stock once. Restock returns only after explicit inspection. Replace the fragile restock:yes text convention with an explicit control and validated reason.

In order-transitions.ts stock operations currently run separately from the later status/history transaction. Refactor inventory helpers to accept the same Prisma transaction client. Recheck expected prior state and available stock inside one short transaction. Commit inventory, movements, order status and history together. Guard against retries, double clicks and simultaneous confirmations. Never permit negative available stock.

Snapshot the purchased item names, prices, component IDs, quantities and gifts at submission. Update quote checks for changes to pack composition even when the price stays unchanged. Continue reading legacy componentsJson snapshots and use the original recipe for old orders. Never recompute historic demand from today's catalog.

Add stock receipts, corrections, loss reasons, low-stock thresholds, movement history and a list of boxes affected by shortages. Add a COD reconciliation screen for expected, collected, remitted, fees and discrepancies. Distinguish order status from money status. Show clear amounts in DH, keep integer centimes internally. Make delivery zones editable with localized names and fees.

## 7. Permissions and quality

Reuse Auth.js and owner/operator accounts. Define one permission matrix and enforce it server-side on protected reads, actions, route handlers, uploads and exports. Owner controls users, roles, sensitive settings, permanent deletion and financial reconciliation. Operators manage routine orders, inventory and catalog work, including creating products and uploading photos. Preserve authorized publishing workflows. Validate all inputs with Zod, including IDs, locale, role, amounts and allowed state changes. Keep last owner access protected. No customer details in broad logs or public pages.

## 8. Focused storefront fixes

- Preserve /brand/panier-icon.png and /brand/whatsapp-icon.png. Keep their artwork, basket count and accessible links. No generic replacements. Preserve the WhatsApp girl's visibility on the storefront and current exclusions for admin and checkout.
- Inspect artifacts/pdp-fit/fr-serum-390.png and ar-serum-390-after-fab.png. The fixed illustrated button overlaps text. On narrow detail pages place the same girl in the help row under the purchase controls, with a clear WhatsApp link and generous target. Keep the desktop floating treatment where space allows. Check sticky cart bars, menus, zoom, safe areas and RTL while scrolling. Keep one accessible WhatsApp control per location.
- ProductDetailLayout currently reserves about 392px for media while the right column can exceed 700px. At 1440 × 900 aim for a 480–520px square gallery, 48–64px gap and a purchase column around 500–560px. Adjust both grid and ProductGallery limits, thumbnails and image sizes together. Keep the photo left and information right in FR and AR. Let short screens scroll naturally. The current mobile height subtraction can shrink photos too far on short devices. Use a safe minimum and verify at 320px and landscape.
- Check the pale purchase button in the saved development images after hydration. A genuinely enabled action should be full burgundy with readable white text. Preserve disabled behavior and show clear reasons if unavailable. Keep quantity and purchase on one row where they fit. Avoid layout shifts. Keep the purchase action visible on the reference 390 × 844 product.
- Make boutique filters work cleanly with many categories, using a compact filter drawer or an accessible overflow row. Keep the current colors and brand. No unrelated homepage rebuild.

## 9. Completion tests and handoff

Use the project's actual scripts for Prisma generation, migrations, typecheck, lint, Vitest, production build and Playwright. Use isolated test data and both FR and AR. Add regression tests and perform these demonstrations.

1. Run migration on a populated copy twice. Compare identities, media links, order history, prices, reservations and stock. Restore a backup successfully. Verify seed reruns cannot overwrite an edited stock level, delivery fee or privacy approval.
2. As an operator create a new category and product through the UI, upload five images, reorder them, choose a cover, enter 95,50 DH, save draft, preview and publish. Check the price, cover, search results, direct URL and basket after refresh in both languages without rebuilding. Unpublish and prove it disappears from public results and direct routes.
3. Create a box requiring two units of one product and one gift. With five available products and three gifts, show two possible boxes. Verify a cart with two boxes plus two of the same product is rejected. Verify later recipe edits leave the original order intact.
4. Simulate simultaneous confirmations for the last unit. Exactly one succeeds. Force an error mid-transition and verify rollback. Cover cancellation, dispatch, inspected returns, restricted actions and COD reconciliation.
5. Verify rejected uploads, reused images, blocked deletion, failed saves, draft privacy, permissions, missing slugs, real HTTP statuses and fresh content after publication.
6. Capture desktop and mobile admin dashboard, product editor, gallery, pack builder, orders, stock and storefront in French and Arabic using synthetic data. Review at 390 × 844 and 1440 × 900, spot-check 320, 768 and 1366. Check keyboard use, touch targets, text contrast, long names, no overlap and no sideways page scrolling. Correct issues and capture again.

Deliver the working implementation, migration and rollback commands, permission matrix, concise French operating guide, changed-file summary, before/after screenshots and honest test results. Report any missing hosting credentials or unverified live configuration separately. Do not substitute mock data for working controls. Finish the local implementation and verification before stopping.
