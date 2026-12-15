# Product requirements — Candy (overview)

## Business

**candy.** (كاندي) is a small family-run Casablanca beauty business. Curated ritual boxes (hammam, Sahara, hair, fragrance) are the primary offer, alongside individual Moroccan/Saharan products (Tabrima, ghassoul, beldi soap, Aker Fassi, gloves, henna, perfumes, musk, oud).

**Creative line:** Ancient rituals. Modern attitude.  
**Arabic line:** طقوس الجمال بطريقتك

### Market constraints

| Constraint | Requirement |
|------------|-------------|
| Locale | French (LTR) + Arabic (RTL) |
| Currency | MAD; display DH / د.م. via `formatMad` |
| Payment | Cash on delivery only — **no card or gateway in foundation phases** |
| Accounts | Guest-first; no mandatory signup in roadmap copy |
| Inventory | Small, growing; show honest availability when backed by data |
| Claims | No fabricated reviews, rankings, medical/safety, or unverified delivery promises |
| Data | P01 must not collect or transmit real customer PII |

## Six-prompt programme

| Phase | Scope | Status |
|-------|--------|--------|
| **P01** | Bootstrap, tokens, asset audit, editorial homepage preview, design lab, 3D technical spike, test harness | **In progress / foundation shipped in code** |
| **P02** | Full responsive flagship homepage, polished static composition | Not started |
| **P03** | Production interactive unboxing, cinematic 3D, asset integration, perf | Not started |
| **P04** | Collections, catalogue, PDP, box conversion pages | Not started |
| **P05** | Guest cart, COD checkout UI, confirmation (mock journey) | Not started |
| **P06** | Visual QA, a11y, RTL polish, performance | Not started |

Out of scope until later programmes: database, admin, courier APIs, inventory concurrency, live analytics, real order dispatch.

## Visual MVP (P01) — what “done” means

Founder can run locally and see:

1. **Home** (`/fr`, `/ar`): masthead, hero editorial split, trust strip, four collection cards, featured box section, sample product cards — all marked as preview data where applicable.
2. **Design lab** (dev): token swatches, typography, brand marks, form controls, cards, trust strip.
3. **Scene lab** (dev): real-time hinged kraft box, representative jars/perfume/glove silhouettes, open/close state machine, WebGL fallback poster.
4. **i18n**: correct `lang`/`dir`, Cairo for Arabic body, logical properties in layout utilities.
5. **Docs**: decisions, reference map, asset register, 3D brief, architecture.

## Future boundaries (do not pre-build in P01)

- Full catalogue routing (`/collections`, `/products/[slug]`)
- Cart persistence and COD form submission
- Authentication, customer accounts
- CMS/ERP, stock sync, courier tracking
- Production GLB pipeline (only contract + procedural spike in P01)

## Success metrics (later phases)

P01 does not define KPI targets. Later: mobile LCP on home, WebGL adoption vs fallback rate, RTL parity checks, axe violations = 0 on key templates.