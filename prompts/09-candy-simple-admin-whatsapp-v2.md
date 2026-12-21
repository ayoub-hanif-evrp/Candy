# Candy 09 v2 — WhatsApp checkout and a simpler family admin

Implement this change in the existing Candy repository. Use this full replacement for the earlier prompt 09. It takes precedence over conflicting requirements in prompts 08 and 09. If any earlier changes already exist, update them in place. Keep the working database-backed catalog, publication revisions, photos, French and Arabic, roles, existing public shop, woven panier, WhatsApp girl and cash on delivery agreed via WhatsApp. Replace public order submission with the WhatsApp flow in section 6. No 3D, redesign of the public shop, new hosting services or new dashboard framework. Implement, test and visually refine the result. Do not stop after planning.

## First understand the baseline

The reviewed GitHub baseline is main at e40d909. Inspect newer local work and preserve it. Read project instructions, schema, migrations, docs, admin components and queries before editing. Open the actual before screenshots in artifacts/p08, especially admin-fr-produits-390, categories-390, coffrets-1440, pack-390 and dashboard-1440. The owner wants to see their records immediately when opening a page. Put editing controls inside the record being edited.

Use an isolated test database and test uploads. Back up a populated local copy and verify restore before migrations. No reset, destructive seed, live operations, real customer messages or actual shipping. Preserve IDs, historical orders, receipts, references, prices, uploaded files, translations, settings and public URLs.

## 1. Six clear destinations

In src/components/admin/AdminShell.tsx and the admin layout use the same six destinations on desktop and mobile, in this order.

| French | Arabic | Purpose |
|---|---|---|
| Tableau de bord | لوحة التحكم | Charts and actions |
| Commandes | الطلبات | Orders recorded by the family |
| Livraisons | التوصيل | Manually recorded deliveries |
| Produits | المنتجات | Individual products |
| Coffrets | الباقات | Gift boxes and their contents |
| Catégories | الفئات | Organize products |

Remove Stock, Médiathèque, Boutique, Réglages and the separate Voir la boutique link from both navigation menus. A small external-link icon in the header may open the actual public shop. The current admin Boutique controls homepage merchandising. Keep that protected route and its saved configuration working, with no sidebar entry. Keep infrequent owner settings and zone configuration accessible via a protected direct route. Keep Collections available through a discreet secondary link in Catégories. Do not merge or destroy its existing data. Retire stock and media-library pages from daily use, remove links from search, quick actions and breadcrumbs, and redirect stale admin bookmarks appropriately. Retain the upload API and public image delivery.

Top bar only needs the Candy wordmark, the current page context, language switch, account and logout. Use a discreet clear test indicator in test mode. Remove the global search field if it duplicates page search. Keep an accessible mobile drawer. Do not show a large collapse button above the navigation.

## 2. Products — replace the exact toolbar in the screenshot

Change src/app/[locale]/admin/catalogue/produits/page.tsx and the corresponding admin queries. Delete the always-visible create form, Actifs selector, ambiguous Filtrer dropdown, second Filtrer button, bulk-action dropdown, category dropdown, Appliquer button and row selection checkboxes. Do not just collapse that entire toolbar behind an icon.

    Produits (7)                                      + Nouveau produit
    [ Rechercher un produit…                                  ]   [⋯]
    Photo et nom              Catégorie       Prix      Statut        ⋯
    [image] Naffa             Cheveux         … DH      Publié        ⋯

Counts, names, prices and statuses come from live records. One search input, immediate clear action, short debounce, no submit step. Search names in both languages and optionally SKU, with no phone-number placeholder. Use a single overflow menu for archived records. Show drafts and published items by default. No SKU strings, stock, permanent price inputs, duplicate links or checkboxes on every row. Row click opens edit, with a real accessible link. Put duplicate-as-draft, hide, archive and restore in the contextual menu. Mobile uses compact thumbnail rows with price and status. At 390 × 844, display several products before scrolling.

### A product owns its information and photographs

Open + Nouveau produit in a focused editor, without demanding names on the list page. In ItemEditor.tsx extract separate ProductEditor and CoffretEditor views if helpful. Share small controls and business logic. Remove the generic four-tab form and permanent validation panel.

- First screen shows names FR/AR, one category picker with inline creation, price in DH, simple Disponible à la commande switch and that item's photos. Use two language tabs for longer descriptions, retain unsaved content across tabs. Keep Arabic fields RTL even in the French UI.
- Auto-generate a unique SKU and slug on creation. Preserve existing URLs. Put optional details, secondary categories, SEO, related items and story under Plus de détails. No technical fields required from the family.
- Use clear actions Enregistrer le brouillon and Publier or Mettre à jour. Show a small review link and contextual validation at the affected fields. Saving photos or toggling a language must not erase typed text. Publishing must include the latest edits and upload results. Preserve draft/live separation and warn on conflicting edits.
- One local Photos section, showing only this record's gallery. Reuse MediaUploader and the existing storage pipeline. Allow phone upload, multiple files, progress, retry, cover selection, replace, sort and remove from this item. Never display the global asset grid, asset IDs or another product's photo controls. Remove the full-library query from ItemEditor. Replacing a shared photo creates a new asset and updates only the current draft link. Keep existing published and shared files intact. Validate that links belong to the authorized draft on the server.

## 3. Coffrets — own table, own editor

Replace the unlabeled list at admin/catalogue/coffrets/page.tsx with a genuine semantic table. Keep the title, + Nouveau coffret and a short name search. Include headers, aligned DH amounts, clear status labels, a row action menu and pagination if needed.

| Coffret | Produits inclus | Prix | Statut | Actions |
|---|---|---:|---|---|
| Cover + box name | Small photo + name per linked product | Box price | Published or draft | Modifier / ⋯ |

Use a 44–52px cover and 28–32px component thumbnails. Wrap names naturally. For a long composition show three then a keyboard-accessible +N that reveals the rest. Use compact stacked rows on mobile. No raw IDs or a horizontal page scrollbar.

The box editor must feel like editing ONE box. Show its own name, own price, own description, own gallery and publication controls. Immediately below, show Composition with the currently linked items only. Each linked item shows **only a small image and its localized name**. No individual product forms, SKU, price, description, categories, status, availability, stock, capacity, limiting item or extra buttons per line. Use a neutral gift icon if an accessory lacks a photograph. Query only the summary fields needed for these rows, in batches.

In PackBuilder.tsx move all selection controls into a focused dialog or mobile sheet opened by Modifier la composition. Only then load the searchable picker. Show names, thumbnails and selection state. Allow quantities, ordering and gift flags inside this dialog only, with quantity one by default. Provide Annuler and Valider. Cancel makes no changes. Validate and save the composition atomically to the box draft, preserving its other edits. Changing membership never edits a product. A product's published name and cover flow through to every linked box. Preserve existing gift quantities, reject invalid or nested boxes, and preserve original historical order contents.

## 4. Categories in one small dialog

Replace the repeated inline forms at admin/catalogue/categories/page.tsx with a clean list of localized name, product count, visibility and ⋯. Clicking the count opens matching products. Keep archived categories hidden by default, including old demo entries. Do not erase them.

+ Nouvelle catégorie opens just Nom français and Nom arabe with Enregistrer and Annuler. Auto-generate the unique slug. Editing opens the same form prefilled. Keep existing slugs stable on rename. Make descriptions optional and preserve existing translations. One clearly labeled visibility switch, with advanced navigation controls inside the menu only if needed. Reorder by drag with accessible keyboard alternatives. Archive asks for reassignment only when necessary. Show product names and counts instead of internal codes. Update affected storefront filters and caches in both languages.

## 5. No stock management anywhere in active operations

Remove stock widgets, filters, columns, tabs, stock entry forms, capacity text, restock questions, stock permissions in active controls and stock actions. Remove stock queries in admin-queries.ts, ItemEditor, statistics and catalog creation. Retire stock mutations. Keep historical tables and data intact and read-only. Do not seed fake unlimited quantities.

Trace all active flows in src/lib/catalog, src/lib/commerce, order submission and server actions. In quote.ts and any retained manual submission logic remove quantity-on-hand checks, pack capacity and aggregate inventory checks. Retire public submission as specified below. In order-transitions.ts stop reserving, releasing, consuming and restocking. Keep legal order transitions, transaction boundaries, audit history, repeat-submit protection, server-side totals, positive quantity limits, prices, delivery checks, publication rules, test/live separation and checkout mode. An otherwise valid item with zero or no stock record must be orderable when enabled.

PackComponent.stockUnitId currently identifies the linked catalog item, including accessories. Keep that compatibility mapping or migrate safely to a catalog-item reference while preserving existing recipes. Never require a StockUnit row to create or sell a pack. Preserve the component quantities in order snapshots. If previously reserved units exist, report them as historical data, without adjusting old balances. The admin availability switch controls future purchases. Use customer wording such as Disponible à la commande, never an invented quantity.

## 6. WhatsApp checkout and manual sales

**This is the only customer order flow.** The website helps a customer compose a message. The customer and Candy agree in WhatsApp. Only then can an authorized family member manually enter a sale. If they do not agree, there is nothing to cancel, archive or delete on the website.

### A. From the basket straight to the conversation

1. Keep the woven panier, illustrated WhatsApp girl, local cart and editable quantities. Keep the girl as the existing general help link. The basket gets its own clear burgundy primary action with a small WhatsApp or chat icon. French label “Passer la commande” and Arabic “إتمام الطلب”. Add a short line immediately beneath it.
   - FR — “WhatsApp va s’ouvrir. Appuyez sur Envoyer pour discuter du prix et de la livraison avec nous.”
   - AR — “سيفتح واتساب. اضغط على إرسال للاتفاق معنا على الثمن والتوصيل.”
2. In src/components/cart/CartPageClient.tsx replace the link to /commande with a direct user-initiated link to the configured Candy WhatsApp number. No intermediate address form, account, online payment, order number, receipt, success page or automatic message. Prepare the link before the tap using the current basket. No asynchronous popup. Support WhatsApp on mobile and WhatsApp Web or desktop through the standard HTTPS link.
3. Reuse src/config/site.ts, whatsappHref and NEXT_PUBLIC_CANDY_WHATSAPP. Validate the configured international number and normalize to digits only. Never guess a recipient, ship a test number to live users or hardcode a second number. Missing or invalid configuration must show a localized error and copy option, without sending to a fallback number. Test mode must use a mock or explicitly configured test recipient. Keep the disabled-mode gate. Keep the ordinary support controls separate.
4. Create one tested, pure bilingual message formatter shared by the link and copy fallback. Build plain Unicode text with actual newlines and WhatsApp emphasis. Encode the text exactly once in the wa.me URL. Preserve accents, apostrophes, Arabic and special characters. Use one line per distinct basket item with its localized name, quantity, unit price and line total. Label boxes clearly and charge each box once. Use integer centimes, the existing money formatter and approved prices. Include an estimated subtotal and indicate that delivery fees, availability and final terms still need agreement. Use actual cart contents. Do not put customer phone, address, name, session IDs or hidden tracking codes into the URL.
5. Precompute from a read-only quote while the cart is visible. Disable the link while quantities or prices are stale, on an empty cart or if a line is unavailable. Handle price changes, removed products and quote errors visibly. Keep customer edits intact. Avoid a second form. The chat text is editable by the customer and is never authoritative for admin prices.
6. Always offer “Copier le message” / “نسخ الرسالة” as a quiet fallback with accessible success/error feedback and selectable text if clipboard access fails. For very long messages, offer copying the complete text and opening the correct chat without prefill. Never truncate items. Keep the cart after navigation, cancellation, return or refresh. Only the customer clears it. The site cannot know whether Send was tapped. Never claim an order was sent or confirmed.

### B. Example messages — illustrative prices only

French example for two units and a gift box

    Bonjour Candy 👋
    Je souhaite commander les articles suivants.

    *Mon panier*
    • Gommage à l’Aker Fassi — 2 × 95 DH = 190 DH
    • Coffret Hammam marocain — 1 × 389 DH = 389 DH

    *Sous-total estimé hors livraison* — 579 DH
    Paiement à la livraison.

    Pouvez-vous me confirmer la disponibilité, les frais de livraison et le prix final ? Merci !

Arabic example for the same cart

    السلام عليكم كاندي 👋
    بغيت نطلب هاد المنتجات.

    *سلّة المشتريات*
    • كوماج بالعكر الفاسي — 2 × 95 د.م. = 190 د.م.
    • باك الحمام المغربي — 1 × 389 د.م. = 389 د.م.

    *المجموع التقريبي بلا توصيل* — 579 د.م.
    الأداء عند الاستلام.

    واش ممكن تأكدو ليا واش المنتجات متوفرة، وشحال التوصيل والثمن النهائي؟ شكراً !

Use the actual localized catalog names. Verify visual ordering of Arabic money expressions. No hardcoded items or prices. The standard click-to-chat reference is https://faq.whatsapp.com/5913398998672934.

### C. Remove the old web order creation path end to end

- The existing CheckoutForm.tsx posts to /api/orders, clears cart state and redirects to /commande/confirmation. Remove that behavior from all public paths. Redirect direct visits to /[locale]/commande to the localized panier. Do not auto-open WhatsApp on page load. Preserve access controls for genuinely historical receipts where needed.
- Retire the public POST handler at src/app/api/orders/route.ts so a stale client or direct request cannot create an order. Return an appropriate non-success response such as 410 for a retired endpoint. Audit any other public mutations and server actions calling submitOrder. Keep authorized manual admin creation separate and protected.
- No website order inbox, “Demandes du site” tab, unread count, pending request, lead, click record, abandoned cart record, import, acceptance flow, WhatsApp webhook or paid messaging API. Do not store a copy of messages, cart contents or WhatsApp URLs in application logs, analytics, cookies or a new database table. The existing browser-only cart may persist for the customer. Read-only product/price queries are fine. No order, quote record, delivery, payment, receipt, audit or dashboard write on a public cart interaction.
- Update FR/AR checkout messages, footer/help copy, metadata and docs so they describe the WhatsApp agreement. Remove promises of automatic registration or confirmation. Preserve existing historical data without fabricating manual sales. Use an explicit legacy classification or cutoff in reporting if required. No automatic conversion.

### D. Manual orders after agreement

- Commandes opens directly on the manual list with + Nouvelle commande. The admin enters the date, customer name, phone, city, optional delivery address, selected products or boxes, quantities, agreed unit prices and delivery fee, plus an optional note. Default to today's date and catalog prices. Permit an authorized override of agreed prices and delivery charges for this sale only, including free delivery. Never change the public catalog by editing an order. Support a sale that differs from the original conversation. Do not import chat text or require any web reference.
- Provide a short review of item totals, delivery and final total. Accept DH with decimal comma or point and calculate exact integer centimes on the server. Validate positive quantities and nonnegative amounts. On explicit Enregistrer only, create one admin-recorded order with a server-generated reference, actor, business date, source, price snapshots and immutable item/box contents. Handle retries and double-clicks idempotently. Reuse existing order/history models and server-side permissions. Keep orderMode for test/live separation. No public creation endpoint.
- Show Date, Référence, Client, Total, Statut and ⋯. Provide search and contextual Enregistrer une livraison. Track corrections and cancellations. A recorded order does not imply money received.
- Livraisons remains manual. + Nouvelle livraison selects a manually saved order, prefills the relevant details and lets the admin record the actual date, optional carrier, reference, outcome and payment. Never create a delivery merely by saving an order. No courier integration or duplicate fee. Use simple actions such as À préparer, En livraison, Livrée, Échec and Retour mapped to valid backend transitions.
- Keep protected owner reconciliation, role checks, test/live isolation and explicit delivery and payment dates. Count cash only when actually recorded. Protect customer details. Keep additive migrations, reviewed historical defaults, indexes and rollback. No disconnected second order system.

## 7. Make the dashboard the most polished page

Replace the text-heavy cards, long audit log and stock panels in admin/page.tsx. Use a light editorial dashboard with real interactive charts. Make data easy to read in five seconds. On desktop use this hierarchy.

    Tableau de bord                 7 j   30 j   90 j         + Nouvelle commande
    Commandes          En livraison          Livrées          Encaissé (DH)
    ┌────────────────────────────────────┐    ┌────────────────────────┐
    │ Encaissements par jour             │    │ État des livraisons    │
    │ Burgundy line and soft area fill   │    │ Donut + labeled legend │
    └────────────────────────────────────┘    └────────────────────────┘
    Dernières commandes                       Produits et coffrets vendus
    Five compact rows → Voir tout              Horizontal bars + thumbnails

Use a single compact period selector. Group dates in Africa/Casablanca. Commandes uses the recorded business date. Delivery status cards and donut use the same selected delivery cohort, grouped by current outcome. Encaissé and its line chart use the actual collection date and amount, never pending orders or courier remittances counted twice. Count sold quantities from delivered order lines, never double count a box and its components. Include only admin-entered orders and their manual delivery/payment records. Exclude legacy website submissions and isolate test data. Label the basis of each measure in short accessible tooltips. Make cards open matching filtered lists.

Use an existing lightweight chart solution or responsive SVG with subtle grid lines, a fine berry stroke, light gradient, hover/tap/focus values and a text alternative. Keep chart code out of the public storefront bundle. Show zero days accurately. Use an honest empty chart and one useful action with no invented metrics. For screenshot testing only, seed a separate demo database with labeled synthetic manual orders and deliveries. Mobile uses a 2×2 metric grid, then full-width graphs with readable legends. No overly tall cards, clipped numbers or empty decorative panels.

Use Candy ivory #FAF6EF, white panels, espresso #2F201E and burgundy #761C38. Use restrained sage, muted gold and clay for chart categories. Pair every color with a label. Cormorant Garamond for the title, Inter for controls and tabular numbers, Cairo for Arabic. Aim for 14–16px controls, 44px touch targets, 10–14px radii, fine borders, crisp Lucide icons, generous section gaps and compact rows. Keep one dominant action per screen. Respect reduced motion. Translate all labels and errors, mirror admin layout for RTL and make focus visible.

## 8. Prove completion

Run typecheck, lint, unit tests, build, then relevant Playwright flows against isolated data. Update obsolete admin and stock tests to verify the new requirements. Keep storefront, protected historical receipt, role and pricing coverage. Update docs/ADMIN_GUIDE.md and remove obsolete stock instructions.

1. Verify desktop sidebar and mobile drawer contain exactly six links. The control rows in the owner's screenshot must be gone. Search, edit, publish, archive and restore still work.
2. Create a category using two names. Add a product with five photos and no stock record. Switch languages, replace its cover, publish and verify both storefronts after refresh. Verify another item sharing the original photo remains unchanged.
3. Open Coffrets and show the table. Open a box and confirm only linked thumbnails and names appear until editing composition. Cancel a change, then save a different one. Check the gift, unchanged underlying products and historical snapshots.
4. Test the full WhatsApp handoff in French and Arabic with no stock rows. Intercept outbound navigation before it leaves the test browser. Never contact a real number. Assert the configured destination, decoded message, box pricing, quantities and arithmetic. Check a 95,50 DH item twice plus a 389 DH box equals 580 DH. Test accents, Arabic, ampersands, empty cart, stale price, unavailable item, invalid recipient, copy fallback and very long messages.
   - Simulate click, repeated click, cancellation, return and refresh. Cart stays intact. No /api/orders POST, no confirmation, no inbox and zero new database records or changed dashboard totals. Direct POST attempts cannot create an order. Test the old checkout URL and both locales.
   - Simulate no agreement and verify no records. Then manually enter a different negotiated sale, save twice quickly and verify exactly one order with the agreed price. No automatic delivery or payment. Record delivery and cash separately, check chart dates and totals, verify original catalog prices remain intact. Test unauthorized writes and test/live isolation.
5. Capture French and Arabic at 390×844 and 1440×900, plus a 320px check. Review the charts with empty and populated data, products, categories, coffret table and editor, order form and deliveries. Fix clipping, overcrowding and overflow. Ensure the public panier and WhatsApp girl remain unchanged.
6. Return the changed files, screenshots with synthetic data only, migration/rollback instructions, commands run, actual test outcomes and any limitations. Do not claim a pass for unrun tests. Finish implementation and verification locally.
