# CANDY — Prompts 05 + 06 of 06 (combined final implementation brief)
## Cash-on-delivery ordering, family-business operations, backend, admin, security, quality and launch readiness

**Execution mode: Cursor Agent / coding mode. Implement, run, inspect, fix and verify.** Read the whole document first. Continue the existing Candy project, not a new application. Execute P05 and P06 sequentially, with checkpoints, and finish the feasible remaining implementation. Do not stop after planning or generate only static concepts. Do not deploy publicly, purchase services, submit real customer orders, send messages to real people, launch advertisements or enable live data collection without the founder's separate approval.

---

## 0. Mission and constraints

You are Candy's senior full-stack product engineer, UX designer, technical lead and release engineer. The visual identity and professional 3D experience established earlier are core brand assets. The final steps must turn that beautiful storefront into a usable, reliable, small Moroccan family business.

**The business model is intentionally simple:** the founder builds and operates the technology, website and marketing; a trusted family member sources, prepares, packages and fulfills traditional beauty products. Start with limited actual inventory. A visitor from a social-media ad discovers a product or pack, adds it to the bag, supplies delivery information, and requests a cash-on-delivery order. The family reviews and confirms the request, prepares the appropriate products, arranges delivery, and records the outcome and cash settlement. Scale the process only when volume justifies it.

Do not build enterprise ERP, marketplace, SaaS multi-tenancy, separate microservices, a complex warehouse, customer accounts, a loyalty system, subscription platform, AI chatbot, mandatory OTP for every shopper, payment provider, or automated courier/ad integrations as part of the first release. No card form, online payment, Apple/Google Pay, payment link, or advance payment. **COD only.** Do not conflate a customer request with a paid or confirmed sale.

Keep the approved Candy brand, design tokens, French/Arabic and genuine RTL, existing photo registry, real 3D and responsive layout. Prioritize the mobile experience and practical administration. Use a single maintainable application and existing package manager/framework. Read installed versions and compatible official documentation before integrating a library or provider. Do not replatform merely to follow this brief.

### 0.1 Execution sequence

1. **P05:** commercial-data readiness, cart, mobile-first checkout, order request UX, quote/validation contract, success/error/recovery states, and tests.
2. **P06:** durable order backend, authenticated operator workspace, stock/pack handling, manual confirmation/fulfillment and COD settlement, production configuration, launch checklist and regression tests. Connect the P05 checkout to the backend and verify end-to-end.
3. Checkpoint P05 after its UX and integration contract work. Local controlled test adapter may be used during P05, explicitly isolated from production, but remove/disable fake submission paths before release. Do not wait for another prompt: continue P06. If a missing commercial fact or infrastructure credential prevents a real implementation, finish independently feasible parts, mark the limitation, and keep live ordering off.

### 0.2 Preflight

- Read root AGENTS.md and active .cursor/rules, P01, latest **02-candy-flagship-homepage-v3.md**, **03-04-candy-cinematic-3d-and-storefront.md**, and existing documentation (design, architecture, requirements, asset register, catalogue, 3D, decisions, progress, reference map).
- Inspect Git status, existing UI/routes/layout/locales, actual designs, existing data and database/auth code if any, dependency versions, environment config, P03 3D status, P04 routes and purchase-area contracts. Run current app, capture desktop/mobile FR/AR baseline. Do not overwrite user edits. If P01–04 genuinely incomplete, repair only essential dependencies and document partial work; do not replace the app.
- Inspect all design references, especially cart, checkout, confirmation and mobile, if present. Match their approved hierarchy and palette while adapting to actual COD needs. If no admin reference exists, create a visually coherent operational interface derived from the Candy design system, prioritizing usability over decorative branding. Never paste screenshots into pages.
- Determine what actual commercial facts are present and approved. A generated label or photo, old fixture, aspirational mockup, or copied competitor price is NOT an approved commercial fact.
- Write a short plan, record phase checks in docs/PROGRESS.md, implement and test. Use small reversible changes; no destructive commands or unauthorized infrastructure creation.

## 1. Authoritative actual catalogue (unchanged)

The existing product/pack registry and exact folder names are authoritative. Do not bring back past fictional products or perfumes. Use current correct stable keys; map the following keys to existing IDs if necessary, without duplicates.

| Product key | Exact source folder under assets/ | Arabic display name (confirm label spelling) |
|---|---|---|
| aker-fassi-scrub | Aker Fassi scrub | كوماج بالعكر الفاسي |
| hair-serum | Hair Serum | سيروم الزيوت الطبيعية |
| mchat | Mchat hair preparation | المشاط الهندي |
| naffa | Naffa hair preparation | النفة للشعر |
| saharan-tabrima | Saharan Tabrima | التبريمة الصحراوية |
| sidr | Sidr powder | مسحوق السدر |
| white-sqala | White Sqala | السقلة البيضاء |

| Pack | Exact source folder | Canonical component keys |
|---|---|---|
| hammam-pack | باك الحمام المغربي | saharan-tabrima, naffa, white-sqala, aker-fassi-scrub |
| bridal-pack | باك العروس | saharan-tabrima, naffa, white-sqala, aker-fassi-scrub, mchat, kessa-glove (included gift) |
| hair-care-pack | باك تساقط الشعر | mchat, hair-serum, naffa |

- Seven individual products, three offers/packs. The hammam glove is one gift component only, not a separately sold eighth product. Each pack currently contains one of each specified member. The bridal pack includes its glove; hammam and hair pack do not. Sidr is not in any pack.
- Keep exact asset folders, including Arabic/space names, unchanged. Use P02–04 optimized registry and actual available shots. Do not generate product photos, download arbitrary stock imagery, invent variants, weights, sizes or ingredients. Do not treat conceptual photos as verified manufactured packaging. Only Candy in Latin lettering on the packaging; rest of label Arabic. Website still FR/AR. No need to change the 3D scene beyond actual regression fixes.
- Preserve the neutral proposed public title باك العناية بالشعر / Coffret Rituel cheveux unless the founder confirms another approved title; folder باك تساقط الشعر remains unchanged. No unverified hair-loss treatment or efficacy claims. Check Arabic spelling against actual packaging, e.g. السقلة البيضاء vs الصقلة البيضاء.
- A single canonical catalogue controls public discovery, quote/order line resolution, admin, component membership, imagery and static 3D model references. Editable business data (price, publication/saleability, inventory) must not create a divergent second catalogue. Preserve stable IDs across migrations, locale switches and historical orders.

## 2. Safety and commercial readiness are deliberate launch gates

Keep a clear distinction between a beautiful preview, an operational test environment, and a live shop.

The founder must supply actual selling prices, actual stock and ready product/pack descriptions, actual delivery fee/service coverage, approved contact and seller details, packaging/label/formula instructions, policy content and the operational confirmation process. Do not make up any of these. The family member should be able to configure prices, stock and availability in a small authenticated admin interface. Approved shipping rules should be configurable without editing frontend source. Unapproved offers remain browse-only; if a price or fee is unresolved, do not accept a live order on that offer/route. Never display an invented number as a real price or delivery cost; never default to free shipping just because no rule exists.

Provide explicit server-enforced order mode (e.g. disabled / test / live, with unambiguous environment boundaries), default to disabled for deployed previews until approved. Validate launch readiness at the server, not merely by hiding a button. Test mode uses isolated synthetic records and clearly labeled UI. Do not expose dev fixtures/admin credentials/debug tools on public production. Do not publish customer-facing placeholder legal documents or imply regulatory compliance. Keep commercial info and legal/policy readiness separate from UI polish.

Before any live collection of name, phone and address, have the founder verify the applicable Moroccan personal-data procedures, disclosures, seller/consumer distance-sale information, hosting location/transfers, courier sharing and product/label requirements with competent authorities or qualified advisers. The CNDP's website guidance addresses sites processing personal data and notification requirements under Law 09-08. Build a clear operational checklist and approved privacy notice surface, not a legal opinion, a company-formation plan or enterprise compliance suite. Use official references in Section 17. Do not collect extra information just because a standard checkout template asks for it.

---

# P05 — Cart and cash-on-delivery order experience

## 3. Visual approach: keep the checkout as good as the shop

Carry forward the Candy editorial identity: approved typography, quiet ivory/berry/rose palette, beautiful product images, aligned margins, soft borders, intentional density and strong primary action. Mobile-first social traffic should reach product choice and order review without unnecessary navigation.

- Use directly useful text and controls, no decorative milestones, fake trust badges, fabricated glowing reviews, marketing filler, surprise fees, or countdown pressure.
- Shared masthead/bag indication appropriate for shopping; checkout may use a simplified header (logo + return to bag/browse + optional locale) to focus attention. Keep logical navigation and browser back/refresh behavior.
- On desktop, elegant two-column layout for delivery form + order summary if reference supports it. On narrow mobile, readable single column, compact order summary and action with no content obscured by sticky footer. Use responsive spacing, correct Arabic typography and logical CSS. Verify touch and keyboard focus.
- COD clearly presented: Paiement à la livraison / الدفع عند الاستلام. No card logos or false payment selection; don't add a radio choice for the only method.
- Use actual product photographs and recognized pack proportions; no extra 3D scene in cart or checkout, and no 3D assets downloaded on those routes.

## 4. Shopping bag (cart) — working, localized, resilient

Implement one shared cart state with typed stable item IDs (SKU + optional real variant only if present), positive integer quantity, immutable line identity and derived display values. Respect existing architecture. Do not duplicate cart logic for drawer, full page, product details and checkout.

- Add to bag from available priced product/pack detail, appropriate card action only if it genuinely helps; show purposeful feedback and a real bag counter. Cart drawer may be used, but a dedicated valid bag route is recommended if necessary for keyboard/mobile and checkout flow. Reconcile existing prototype controls; no dead actions. For unpriced/unavailable items, show honest information and a browsing action, not a fake add button.
- Merge same item quantities; support decrement/increment, direct validated quantity if useful, remove and clear with sensible feedback. Quantity 1 is a normal order; no mandatory account or minimum quantity unless founder approves. Avoid infinite increments, duplicate rows, or invalid numbers. Set reasonable configurable max per item/request for abuse protection; this is not a claim about available stock.
- Preserve cart across refresh and locale navigation using existing local session storage/persistence strategy. Store only stable item identifiers, quantities and non-sensitive schema/version metadata client-side; do not store contact/address or trusted prices in local storage. Handle corrupt/versioned/stale contents and inaccessible storage safely. Prevent hydration flicker and stale old IDs. Across tabs, synchronize when practical without a new state library.
- Local display of estimated subtotal based on current approved catalogue data; server quote becomes authoritative in checkout. Money in MAD, internally integer centimes or exact equivalent (no floating-point money math). Cart truth is not client-calculated price, discount, delivery, stock, tax or eligibility. Missing/outdated prices and archived/unavailable items must be resolved, not treated as zero.
- Show thumbnail, name, quantity, line subtotal when known, remove/update controls, item counts, continue shopping and review order. Packs sold as pack line items, not charged again for their components/gift. No made-up bundle savings, free shipping, promo code UI, tax line or invented delivery promise. Empty bag has a meaningful browse route. Cart errors identify actual item and next action.
- Test quantity boundaries, merging, invalid IDs, locale persistence, refresh, empty state, unavailable data, two products in different packs and mixed pack/single order.

## 5. Checkout: guest, minimal, valid and honest

**Recommended UX: one mobile-friendly review page with concise form and order summary; no account creation and no forced multi-step funnel.** Adapt to provided designs without unnecessary steps.

### 5.1 Collect only operationally necessary fields

For real delivery, configurable founder-approved form:
- Customer name (one full name field unless operationally required otherwise).
- Moroccan phone number for confirmation/delivery.
- City/commune (supported rule or honest unsupported-city handling).
- Delivery address with practical details; optional delivery note only if needed.
- Optional extra information only when actually necessary. Do not request CNI, birth date, card/bank info, location permission, password, mandatory email or marketing opt-in. Do not automatically derive precise location.

Accept realistic local/international phone representations, normalize on the server using a proven parser or well-tested supported input rules; allow Moroccan digits/spacing and international prefix rather than arbitrary brittle regex. Do not promise a validated number is reachable or owned by the customer, and do not infer it from user location. Handle Unicode Arabic/French names and addresses; avoid forcing Latin alphabet, ASCII-only text or a meaningless minimum name length. Bound lengths, trim and validate both client and server; preserve intentional text. Do not reject legitimate addresses purely because formatting differs. Form has associated labels/autocomplete attributes, appropriate input modes, localized errors, inline validation and accessible summary/focus on submit, without discarding valid fields on retry.

### 5.2 Shipping and order review

- Supported areas and actual fees are founder-configured. Select a known serviceable city/zone, then recalculate quote; do not use a random carrier list or hard-code Casablanca-only/whole-Morocco/free-delivery assumptions.
- Provide an authoritative quote that includes resolved items, quantities, unit/line prices, subtotal, shipping fee (only if configured), total COD in MAD, current saleability, stock/availability check and quote expiry/revision if useful. Do not add arbitrary fees. Explain that order remains subject to confirmation if that is the operating model. If coverage/price cannot be determined, explain next step and prevent live submit. Do not collect a real order under undisclosed delivery costs.
- Server revalidates price/inventory/coverage when preparing the quote AND on submission; if factors changed, re-present updated total and require customer review instead of silently raising price or removing items. Explicit quote fingerprints/version/hash or equivalent server-side comparison. Do not trust client-sent totals, stock or product names.
- Review all line items including pack name, actual quantity and visible total; buyer can return/edit cart or delivery details without losing non-sensitive selections. Clearly state amount payable upon delivery, not “paid”.
- Show approved seller/return/delivery/privacy information as relevant and approved form notice before submission. Do not treat a generic checkbox as universal lawful basis or opt customers into marketing automatically. If mandatory approval/policy is missing, production gate remains disabled.
- Clear primary action (e.g. **Envoyer ma demande de commande / إرسال طلب الشراء**, or founder-approved wording that matches pending confirmation). Disable during request, not merely on first click without feedback. Support network failure and retry with same idempotency key, consistent error messages, no double submit. Validate server availability and show real error if unavailable.

### 5.3 Confirm only what actually occurred

On successfully durable server-created PENDING request, show a branded confirmation page/state, order reference, item summary and COD amount, and concise expectation that the family will contact customer or otherwise confirm via the approved workflow. **Never claim confirmed, shipped, paid or guaranteed delivery at submission.** Do not generate an apparent success screen on timeout/failure or a simulated public endpoint. Clear cart only after durable success (or an idempotent recovered success). Keep it intact for errors. Avoid exposing contact/address in URLs, analytics, receipts shared by public links or screenshots; if using a receipt route use secure opaque token or safe per-session result, no enumerable public order endpoint. Basic public reference is NOT authorization to access order details. A confirmation page should not leak another customer's order if reference guessed. Real customer messages optional in P06 only with approval/configuration; no fake sending.

## 6. P05 API boundary and controlled preview

Use existing framework server architecture. Write typed shared contract/validation for:
- quote request: item IDs + quantities, supported zone, only necessary fields.
- quote response: resolved lines, explicit availability/errors, money fields and revision/review information.
- submit request: valid cart IDs + quantities + delivery fields + quote revision/expected total + idempotency token and necessary notice acknowledgement; server derives truth.
- success: safe reference/result, accepted state and safe totals.
- normalized error family: invalid input, unavailable item, unsupported shipping, requote required, order mode disabled, temporary failure, rate limit and safe unexpected error.

No public endpoint returns cost/margin, supplier details, customer list or stock ledger. Use minimal stable error codes; translate UI without leaking internal exception strings. Use one implementation strategy to prevent duplicate client/server schemas from diverging.

For P05 visual work before durable backend is connected, isolated dev/test adapter with explicit synthetic result; public preview remains in disabled mode. P06 removes mock success for real submissions. Test adapter only in test/local configuration, not a selectable public endpoint.

### P05 checkpoint
- Capture cart empty/filled, checkout desktop/mobile, AR RTL, form errors, delivery unavailable, quote changed, disabled/test states, pending receipt; compare with actual design references, fix visual issues.
- Run existing lint/typecheck/tests and build, focused cart/form/quote integration tests. Document commands, results, actual screenshot paths, missing real data. Then proceed to P06.

---

# P06 — operational backend, inventory, admin and launch

## 7. Architecture: small, robust, low maintenance

Use the existing full-stack framework and data/auth tooling if already suitable. Prefer one app/server and one durable relational database for transactional orders, inventory and admin. If none exists, choose a small managed PostgreSQL-compatible persistence approach, compatible ORM/migration layer and established auth mechanism suited to the actual chosen host; justify choice and exact versions in docs. Local test DB must be dedicated and isolated. SQLite may serve local development/test only if appropriate; do not assume an ephemeral serverless filesystem is production persistence. Do not create remote infrastructure, register services or pay for hosting without the founder's authorization. If no remote credentials supplied, supply reproducible local instructions and production env template; implement/test locally where tools allow. Do not invent secrets or claim deployment.

Maintain single source for catalogue definitions/recipes plus editable approved price, enabled/availability and shared inventory data keyed by stable ID. Choose one clear strategy: seed/update typed catalogue records with idempotent migration and DB-backed commercial fields, or existing coherent DB catalogue. Do not overwrite founder-entered prices/stock on re-seed or allow data definitions to drift. Ensure historical orders store immutable purchase snapshots; catalogue edits must not rewrite old order amounts or recipes.

### 7.1 Suggested minimal schema (adapt to actual existing model, not gratuitous tables)

- Catalogue item: ID/slug, kind (product/pack), label names, category, active/published/orderable flags, price in centimes (nullable until approved), version/updatedAt; reference photos from existing asset registry.
- Pack membership: canonical component key + quantity (1 each today), gift flag; if code-defined, validate against stable catalogue/stock keys and snapshot into orders. Do not represent glove as a standalone sellable offer.
- Stock unit: seven individual product IDs and gift unit kessa-glove, on-hand/available/reserved accounting (or ledger-derived equivalents); optional box packaging supplies only if actually tracked. Use real units of sale, not invented grams/ingredients/raw supplier BOM.
- Inventory movements: immutable audit event, stock unit, quantity delta or reservation operation, reason, order/line linkage when relevant, actor, timestamp. Maintain nonnegative invariants. Do not silently overwrite stock balance without movement history.
- Delivery rule: canonical zone/city/service coverage, enabled state, approved fee in centimes, version. Avoid complex courier integrations.
- Order: unique internal ID, random public ref, unique idempotency key/scope and request fingerprint, customer name/phone/address/city/note (minimal), locale, delivery-rule snapshot, amounts, order state, COD collection/settlement state if useful, created/updated timestamps, version.
- Order line: item key, title snapshot (appropriate locales), quantity, unit/line amount, component/pack snapshot including gift, optional confirmed unit cost snapshot only if actual cost entered.
- Order status history: from/to, actor, reason, time, audit context; admin users/roles/auth from existing supported provider. Optional operational note and courier reference. Use separate fields for payment/settlement and shipment status when needed, not overloaded “paid/shipped” flag.
- Optional accurate cost/expense and manual daily ad spend input only if useful; do not turn first version into full accounting. Avoid personal data in audit details beyond operational need.

Use DB constraints/transactions/indexes for reference integrity, state/version, money, positive quantities, uniqueness, idempotency, status and date queries. Timestamps stored as reliable instants; admin display Africa/Casablanca with local formatting. Use migrations, safe seed data isolated from production, .env.example placeholders and documented reset for local test DB only. Never reset a live database.

## 8. Order submission and protection against duplicates

A request is accepted only if the server is in an appropriate mode, required business configuration/approved data is complete, payload passes schema, selected current items are buyable, coverage and totals match customer-reviewed quote, and requested quantities fit policy and current availability. Quote is not a permanent reservation.

- Server validates max payload/line count/quantities, delivery data, content type and business rules. Resolve IDs, unit prices and recipe snapshots server-side. Expand component quantities for packs; calculate required aggregate units across all lines, e.g. 1 standalone Naffa plus 2 bridal packs and 1 hammam pack consumes 4 Naffa. Gift consumption must be counted, not priced as separate line.
- Validate current availability on request and again on confirmation. For low-stock COD operations, the recommended initial policy is **request received pending manual confirmation (no stock reservation yet), reserve atomically only when operator confirms**. Public copy says request awaiting confirmation and no stock guarantee. This avoids indefinite holds caused by unverified/fake COD requests. Alternative short-lived, capped holds only if explicitly justified and implemented with reliable expiry/release; do not silently mix policies. Multiple pending requests may compete for stock, so make confirmation conflict visible and require manual resolution/customer agreement, not automatic substitution. Do not confirm orders against unavailable stock.
- Create durable order + lines + initial status atomically. Unique idempotency key per submission and normalized fingerprint ensure repeated request with same key/payload returns same accepted safe result, not duplicate. Same key with different payload returns conflict. Scope keys appropriately, do not let one session recover another person's data by guessing key. Client retries reuse key for uncertain outcome, new key for intentionally changed order. Race/concurrent requests tested. Do not rely only on disabled button.
- Use distributed/shared or durable rate-limiting appropriate to actual hosting (not process-local-only in multi-instance production), sensible anti-spam and abuse controls, capped request sizes, optional accessible honeypot/time signal if justified, manual duplicate warning for matching phone/recent order without silently rejecting legitimate repeat purchase. Minimize retention of abuse identifiers, avoid blanket IP/user tracking and CAPTCHAs unless necessary.
- Return safe response only after commit. Notification failure must not create duplicates or roll back durable order; if later sending enabled use idempotent/outbox-like delivery rather than unobserved fire-and-forget. First release may simply rely on admin pending queue. No automatic SMS, WhatsApp or email without configured sender, approved handling and explicit authorization. Manual contact uses approved channel and minimal necessary data.
- Handle DB failure, stale price/revision, no stock, unsupported city, invalid session, disabled/test mode and concurrent confirmation, with helpful localized UI and privacy-safe logs. Do not leak raw database errors.

## 9. Inventory — simple shared components, not double counting

Because family inventory starts small, implement stock at **actual finished sellable container/unit** level, plus bridal glove. Virtual packs assembled from their component units on demand. A packed bundle can be operationally assembled at fulfillment, but do not keep independent fictitious pack stock that double counts the same jars. If founder actually holds preassembled dedicated stock, document and implement explicit conversion/assembly movements before counting it separately; default is virtual packs.

Use an explicit availability formula: available = on-hand minus active reservations; pack availability = minimum floor(available component / required component quantity) over required members, including gift. For shared pack + standalone lines in one order aggregate component demand first, then compare to availability. A pack may show available while another pending request could use same stock; final confirmation transaction is authoritative.

Recommended movement rules:
- Inbound actual stock received: increment on-hand with reason and actor.
- Pending request: no reservation under default policy; available check at creation not a guarantee. Operator sees potential conflicts/needs confirmation.
- Confirm: in a single transaction, check aggregate components, reserve exactly quantity once, update status, write audit. Lock/check appropriate rows consistently or use safe conditional transactional writes; concurrent confirmations cannot make availability negative.
- Prepare: keep reservation, show actual packing checklist derived from snapshot. Cancel confirmed before shipment: release reservation once; cancel pending: no stock change.
- Shipment handoff: atomically consume reserved units and decrement on-hand once, clear reservation, add movement. Keep actual carrier handoff separate from delivery success.
- Failed delivery/refusal after dispatch: shipment stock is **not** available until physically returned and inspected. Mark returned-to-stock only after operator confirms actual usable return; damaged/discarded does not increment. Prevent duplicate stock restore. Record loss/reason where appropriate.
- Corrections: authenticated manual adjustments with reason; no negative on-hand or adjustments that invalidate existing reservations without explicit reconciliation. Keep history, display units reserved/available, low stock only from approved threshold. Costs optional and private.
- Never silently substitute products for an incomplete pack, remove bridal glove, or count one gift twice. Price for pack is separately approved, never computed by inventing component prices.

Test the math, simultaneous confirmations, cancellation, shipment, refused order & inspection, two packs competing for Naffa, gift bottleneck, zero stock and stock adjustment constraints. Keep implementation understandable and explain the four basic stock operations in docs.

## 10. Family operator workspace — secure, simple, effective

Build a responsive private admin workspace, visually distinct from public browsing but coherent with Candy color, type, icons, spacing and accessibility. It must be usable by a family member without coding skills, primarily on phone and ordinary laptop. Avoid enterprise dashboards with dozens of KPIs. Prefer clear task-oriented navigation: **Commandes / الطلبات, Stock / المخزون, Catalogue / المنتجات, Livraison & réglages / التوصيل والإعدادات** and concise dashboard. Default FR/AR where appropriate, Arabic operator usability not sacrificed; reuse locale system without exposing admin to public navigation. No public self-signup for admin.

### 10.1 Authentication and roles

Use established framework/auth provider with secure session management. Separate individually authenticated owner/founder and family operator accounts, not a hard-coded shared admin password. Owner manages users, operational config and sensitive financial/export settings; family operator handles approved catalogue stock/order tasks. Clearly document permission matrix; allow owner-granted price/catalogue editing if intended. Use server-side authorization on every protected page, query, mutation, export and state transition (not UI hiding). Check per-record access if applicable. Account/bootstrap setup must be safe and private, no public “create owner” endpoint, default credentials, open registration or plaintext passwords. Use provider-supported MFA if available/appropriate; support secure password recovery via approved channel, session expiration/revocation, sign-out. If actual auth setup blocked, admin is inaccessible publicly; provide safe local test configuration, never bypass in production.

### 10.2 Daily dashboard and order queue

- Focus routine: pending confirmation, confirmed/to prepare, ready/to hand off, in transit, exceptions/returns, completed. Show actual counts and recent requests from DB with clear date/state. No fake revenue chart.
- List orders newest/actionable first, status filter, date range, safe search by ref or phone for authorized roles; pagination if meaningful, concise mobile cards or table adapting to screen. Display only operationally necessary PII. Good empty/error/loading states, refresh on mutations and safe concurrency handling.
- Order details: order reference, current state, timestamp, customer delivery data accessible to authorized users, purchased line snapshot, actual pack contents and quantities, stock/packing checklist, money due COD, delivery rule snapshot, note, state history. Avoid showing cost/margin to family role unless owner approved.
- Actionable primary next step, explicit confirmation for impactful state changes, required reason for cancellation/failed delivery/corrections, prevent impossible jumps. If another operator changed request, refresh current state; do not silently overwrite. On dashboard counts actual queries, not placeholder estimates.
- Confirmation procedure: operator checks phone and request by approved manual method (no automatic messages without approval), verifies delivery/stock and confirms. Can mark unreachable/pending follow-up; if no stock, keep pending/reject with reason and handle via approved customer communication. Any change to customer-reviewed items, address/fee or total requires agreement, recorded controlled revision and re-quote/revalidation; simpler first version may cancel and create a fresh explicitly confirmed request via approved flow rather than implement free-form edits. Never silently alter totals.
- Provide copyable reference/contact and concise printable packing slip/courier handoff if useful, restricted to authorized roles. Use real data only; no automatic external send. Include minimum delivery fields necessary for courier. No pasted secret URLs. Export optional controlled owner-only CSV if truly needed for courier or bookkeeping; sanitize spreadsheet formula injection, limit scope/date, audit export, do not expose publicly or log contents. Manual courier tracking reference optional, no fake live carrier integration.

### 10.3 State machine and COD settlement

Use a clear transition map and test it; adapt wording to actual process. Suggested core:
PENDING_CONFIRMATION → CONFIRMED (reservation) → PREPARING → READY_FOR_DISPATCH → DISPATCHED (stock consumed) → DELIVERED.
PENDING/CONFIRMED/PREPARING/READY → CANCELLED with reason (release if reserved). DISPATCHED → DELIVERY_FAILED/RETURN_EXPECTED → RETURN_RECEIVED (inspection and any stock recovery separately logged). Handle delivery failures/retries with explicit states, no double-charge/reservation. Do not use status strings that imply delivery happened simply because dispatched. Keep state actions transactional and idempotent.

COD collection/settlement separate:
- Amount due = exact order total snapshot agreed by customer.
- Received request/confirmed/dispatched does not mean cash collected.
- Mark delivered only from trusted actual operator/courier information. COD collection status (e.g. not collected / reported collected / remitted / discrepancy) recorded separately, including actual amount, date and reference where available.
- Courier payout/remittance may differ from total due because of approved documented fees or discrepancy. Record amount actually received and actual fees if known, never count both collected and remitted as two sales. Do not invent courier terms, fees or remittance schedules. Returns/refusal not revenue.
- Dashboard business metrics only from defined real states: requests, confirmed, dispatched, delivered, cancellations/refusal, pending remittance, actual cash received. Distinguish confirmed/order GMV, delivered order value, collected and remitted cash. No claimed profit without actual product, packaging, shipping/courier, returns, ad and other relevant cost inputs.

### 10.4 Catalogue, pricing, stock and delivery settings

- Owner/family authorized edits of current price, draft/published/orderable flags, approved public names/copy only if allowed, actual stock movements, low-stock threshold and eligible delivery zones/fees. Preserve canonical product IDs, recipes and photos. Do not build a generic page-builder or dangerous arbitrary HTML upload. For photos/recipes/design changes, continue controlled engineering workflow unless a real requirement arises.
- Show real photo, current price (blank if unknown), availability from stock, recipe relationships and changes preview. Draft/off state clear; publication/orderability separate from hidden/disabled shop launch mode. Validation and confirmation for changes. Snapshot history orders preserved. No global manual count input that overwrites inventory ledger.
- Stock screen shows seven real units + glove, on-hand/reserved/available, packs' computed possible quantity, low-stock/zero state, recent changes, inbound/correction/return actions with reason. Family can enter small received quantities quickly. No enterprise BOM, supplier integration or accounting package.
- Delivery settings: actual supported zones with real fees, enable/disable, approved seller support details and link to policy config; empty initial configuration fails closed. Preview total before enabling.
- Owner can see launch readiness (missing prices, stock records, delivery fees, policy approvals, contact, order mode, environment and auth) with actual checklist, not fabricated badges. Order-mode live enable requires explicit founder action and valid server configuration; prefer deployment environment or protected owner setting with audit. Test mode cannot be accidentally exposed to real traffic.

## 11. Security, privacy and operational reliability

Treat name, phone and address as real personal information. Do not include in public page metadata, browser URL, analytics events, localStorage, unredacted logs, third-party error reports, dev screenshots, public exports or test fixtures. Do not collect unnecessary data. Limit who can see and export orders. Keep admin pages and APIs private, authenticated, server-authorized and non-cacheable. Protect secrets through environment/config, never put in client bundle or Git. Use placeholders in .env.example. Inspect for leaked keys and old test credentials.

- Follow supported auth/session configuration, secure HttpOnly/Secure/SameSite cookies where appropriate, transport security in production, logout/revocation; protect authenticated state-changing operations from CSRF using framework/provider-supported protections (don't assume cookie settings alone solve every case). Restrict CORS/origin appropriately, avoid unsafe public mutation endpoints and cross-origin side effects. Use server-side schema validation, parameterized queries/ORM, escaping, bounded payloads and rate limits. No dynamic raw SQL or untrusted HTML injection. Check authorization on each operation, including route actions, receipts and exports; random IDs are not permissions.
- Use a practical security-header setup compatible with actual Next/React/3D/assets and deployment; verify CSP or appropriate restrictions, frame embedding policy, referrer behavior, HTTPS and sensitive caching. Do not disable necessary protections to make a demo pass. Review dependencies and relevant advisories, record residual issues; never invent a security audit or blindly upgrade major versions.
- Document purpose, approved notice, access, retention/deletion or anonymization process, backups and courier sharing. Retention duration/requirements must be founder-approved and legally validated, not arbitrarily presented as law. Support authorized correction/deletion request workflow as appropriate, respecting required business records; include safe runbook, not an unrestricted public delete-by-phone API. Avoid collecting/retaining tracking PII beyond required purpose. Confirm host/data transfer and CNDP procedures before live processing.
- Secure connection to DB, least privilege credentials, durable backup with tested restoration procedure where possible, separation dev/test/staging/prod, migration backup/recovery plan. For managed service not provisioned, clearly document what's untested. Avoid memory-only order storage, browser-only admin or public unauthenticated spreadsheets as database.
- Minimal structured server logs with event type/internal request ID, error code and time, redacted info; monitor submission errors, confirmation conflicts, DB failures and abuse; no PII/secrets. Health endpoint reveals only minimal status, not database details. No automatic notifications until actual channels approved. Don't silently claim monitoring/backups enabled if merely documented.

---

# Launch-readiness and marketing measurement (lean, not ad automation)

## 12. Prepare a real operational handoff

Provide a simple daily operating checklist suitable for the family:
1. Receive/source actual finished products and record inventory; update prices only on real data.
2. Check pending requests and contact/confirm through approved manual channel; reserve stock atomically.
3. Prepare packs against accurate recipe checklist; hand to actual courier; record shipment and tracking reference if available.
4. Update delivered/failed/return outcome; inspect returns before restoring inventory.
5. Reconcile actual COD amount collected/remitted and fees; review exceptions and stock; owner evaluates shop results.

Write an owner guide and short operator guide, ideally French and Arabic where useful or with bilingual UI terms. Explain how to log in, confirm/cancel, correct inventory, handle pending stock conflicts, record delivery failures/returns, price/availability and fee updates. Clearly distinguish these actions from checkout. Use synthetic examples and no fabricated real customer data.

## 13. Minimal business intelligence / marketing readiness

The founder's planned acquisition is social ads, not a giant analytics platform. Implement a modest, privacy-conscious approach:
- Keep site fast, shareable, locale-aware metadata, real OG images and stable product/pack landing URLs. Ensure deep links from campaigns route to actual offers. Do not alter Candy design with tracking-related banners beyond approved privacy/consent requirements.
- Customer-facing optional measurement should be disabled by default until approved. Prefer privacy-preserving aggregate metrics from real operational orders (daily requests, confirmation rate, dispatch, delivery/refusal rate, actual cash states). If founder configures campaign attribution, allow only bounded approved UTM fields or allowlisted campaign identifier, sanitize/drop unexpected or sensitive data, collect only with necessary approval/notice/consent as applicable. No customer phone/name/address, exact location or sensitive details in analytics logs or ad pixels. Do not embed ad platform tags, tracking pixels, fingerprinting or external analytics scripts by default. Do not launch campaigns, choose targeting, create accounts or spend money.
- If measuring funnel, distinguish page view/product view/cart/checkout/request accepted, confirmed/delivered and actual remittance. Test event semantics and deduplication in test mode; do not report request as paid purchase or count repeat receipt reloads. A single optional approved analytics adapter is enough.
- Owner can use real operational counts to assess actual business outcomes. If costs and ad spend are approved/entered, optional simple per-period contribution calculation: delivered value or actual net receipts using a consistently documented basis, less known product/packaging/delivery/refusal/ad costs without double counting courier fees. Show missing inputs explicitly, no false profit, ROI or promised results. Do not create a complex accounting system. A CSV or simple aggregate report may be sufficient; specify scope and privacy.

## 14. Production configuration and launch gate

Prepare deployable project, not unauthorized deployment:
- Inspect actual host preferences or existing config. Recommend a compatible low-maintenance deployment arrangement for current stack (one web service and managed durable DB, optional auth provider if required); record assumptions and alternative for local development. Do not hard-code a vendor/price plan or create accounts. Use official current docs to verify actual runtime, DB connection and secret handling at implementation time. For real services requiring credentials ask founder later; complete local work.
- Document exact local setup, env vars, install, migrations, seed/test, build/start, test and deployment steps for chosen target, safe migration/recovery, authentication/bootstrap, backups and rollback. Include build/deployment config if appropriate, static assets optimized, correct production locale/base domain when supplied, sitemap/robots/metadata with preview noindex preserved until live. No public dev labs.
- Ensure production app cannot start order processing with test/preview data, default passwords, missing prices/fees/policy/settings, incorrect environment, insecure auth or unreachable durable DB. Use server-side gate and clear operational state. Public preview can remain fully browsable.
- Explicit founder checklist before enabling live:
  * Verify actual catalogue prices, final product/pack/label/formula/quantity instructions, eligibility and available finished stock + gifts, physical packaging dimensions/photos and approved descriptions.
  * Confirm delivery coverage, real shipping fees/return process, contact and confirmation workflow, courier arrangement, COD remittance accounting.
  * Verify seller and consumer disclosures, privacy/retention/hosting/sharing and applicable CNDP/product-related procedures, approve final policy text and real contact.
  * Configure production database/auth secure accounts, secrets, HTTPS, backup/restore and monitoring; isolate test records, disable fixtures and fake paths.
  * Perform one authorized end-to-end test order in staging with synthetic data; only then request explicit approval for live mode/ad launch. Real orders/contact or external notifications require separate permission.
- Do not declare publicly live, paid or compliant solely because build passes. Separate implementation readiness, commercial-data readiness, operational readiness and actual deployment.

---

## 15. Full regression suite and visual acceptance

Run actual scripts from package.json: lint, strict typecheck, relevant unit/integration/browser tests, production build and start. Add focused tests with existing tooling. Use isolated synthetic records only, not real customer details. If environment cannot run DB/browser/WebGL, state what was skipped and how to reproduce. Do not fabricate test results, security guarantees, Lighthouse scores or performance data.

### Required functional tests
- P01–P04 regression: exact 7 individual products, 3 packs, correct gift membership and photo registry, FR/AR shop/detail routes, no old perfume items. Homepage still visually polished; genuine 3D available as previously implemented, lazy loaded, fallback/reduced motion works, no extra WebGL on other routes.
- Guest cart: merge quantities, remove, locale change, refresh/Back, invalid/corrupted store, stale item, mixed pack + singles.
- Quote: server money math, approved fees and item eligibility, missing price/fee, disabled order mode, unsupported zone, stale data/requote, no client total trust; gift no independent charge; aggregate component demand, zero stock.
- Checkout: name/phone/address in French/Arabic, valid/invalid field errors, quote mismatch, unavailable DB or network, retry and no duplicate, cart cleared only on durable success, pending confirmation receipt, no direct access to other receipts or PII, disabled/test/live boundaries.
- Backend: durable order/line snapshots and idempotent return, same-key conflict, concurrent confirmations sharing limited stock, atomic rollback, no negative inventory, cancel release, dispatch consume once, failed shipment not restocked, inspection/return once, adjustment permissions, historical prices after edits, valid/invalid transitions, correct COD collection/remit distinctions.
- Auth: anonymous/unauthorized page/API/actions/exports blocked on server; roles enforced, login/logout/session behavior, no shared default creds, CSRF/auth protections tested where applicable, rate limit/oversized payload behavior, safe generic errors and PII-free logs; no public test/debug endpoints.
- Admin: actual order queue, filters/search, detail/packing checklist, family workflow from confirmation to return/delivered, price/stock/zone config, dashboard counts from DB, pending settlement and owner-specific restrictions, mobile usability.
- Production config: missing required settings fails closed, preview no real submissions, safe test setup/migration/seed, no client/server secret exposure, no public PII, no online payment or fake customer account, no unintended external network/notification/ad activity.

### Real visual review

Use actual screenshot tooling and inspect before/after at 320/390/768/1024/1440 widths and wide desktop, both FR/AR. Use public/customer screenshots with synthetic data. Capture established artifacts/p05 and artifacts/p06:
- Cart drawer/page filled/empty, checkout phone and desktop, mobile address/validation and pending receipt, RTL, changed price/unavailable/disabled state.
- Admin login, dashboard, order list, detail + state/packing actions, stock, catalogue pricing and delivery settings on desktop/mobile; synthetic orders only.
- Homepage and representative product/pack page (FR/AR), real 3D scene and fallback to check no regression.
Compare to founder references and existing Candy visual system; verify contrast, Arabic shaping and alignment, reasonable touch targets, keyboard navigation, modal focus, labels/errors, scroll, responsive layout, image crop, no hidden controls or broken links. Inspect network/console for errors, no unnecessary 3D bundle requests on checkout/admin, no accidental personal-data logging, and actual payload/response measurements if tooling permits. Fix highest-impact issues, record exact evidence paths and limitations. No opaque “done” if not reviewed.

## 16. Deliverables, checkpoints and final founder report

Update existing documentation consistently, not parallel contradictory files:
- docs/PROGRESS.md: separate P05/P06 status (complete / partial / blocked), commands/results, visual evidence, known issues and commercial/deployment readiness.
- docs/ARCHITECTURE.md and relevant data/product docs: DB schema/migrations, canonical catalogue and pack stock policy, quote/order contracts, state machine, privacy/auth/role model, dependencies and route map.
- docs/DECISIONS.md: pending-not-reserved/atomic confirmation policy (or justified tested alternate), actual assumptions, hosting/DB/auth choice, launch gate, COD settlement, no tracking default.
- docs/ASSET_REGISTER.md / REFERENCE_MAP.md / 3D docs only if affected, preserve approved identity.
- docs/OPERATIONS.md: concise daily family workflow, cancel/return/reconcile, exception handling, stock management, actual owner/operator permissions.
- docs/DEPLOYMENT.md and .env.example: local and proposed production setup with no secrets, commands, health/rollback/backup, environment isolation and release steps.
- docs/LAUNCH_CHECKLIST.md: exact unresolved founder inputs and explicit actions to enable live; no invented prices, data or compliance status.

Final report:
1. What P05/P06 actually implemented, major routes and operation sequence.
2. Exact local preview/test commands and URLs for public FR/AR and private admin; safe test access/setup method, never reveal passwords in report or commit.
3. Actual backend/storage/auth setup, where test vs live differs, whether end-to-end tested and any blocked credential/tool dependencies.
4. Show exact inventory and COD flow, order states, example of shared stock conflict and actual resolution, plus family instructions.
5. Test/build/visual results and evidence, known flaws/limits; P01–04/3D regression status. State whether real physical dimensions or unverified labels/photos remain unresolved.
6. Required founder inputs (actual prices, stock, delivery rules, approved labels/descriptions and seller/privacy details, host choice/credentials, approved recipients/courier, legal checks); separate code completion from release readiness.
7. Suggested checkpoint commit message. Do not commit, push, deploy, send real notifications, launch ads or enable live without authorization.

## 17. Reference material to verify with current official sources

Use these as implementation/readiness references, not as a substitute for a qualified local compliance review or a claim that Candy is compliant. For implementation-specific framework/database/auth/hosting APIs, verify official documentation for installed versions and chosen provider.

- CNDP, Moroccan website personal-data compliance guidance: https://www.cndp.ma/conformite-des-sites-web/
- CNDP, data processing principles/conditions: https://www.cndp.ma/conditions/
- Moroccan Ministry of Industry and Commerce, consumer rights and distance-sale information: https://www.mcinet.gov.ma/fr/content/protection-consommateur/droits-garantis-aux-consommateurs
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/ (authentication, authorization, session management, input validation, CSRF and logging guidance); CSRF reference: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html

---

**Begin now. Build the guest COD experience, connect it to durable orders and a simple family operator workspace, verify the complete application, and leave a safe, attractive, maintainable storefront ready for the founder's final commercial and launch approvals.**
