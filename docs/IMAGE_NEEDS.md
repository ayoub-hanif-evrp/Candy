# Candy — image needs brief (world-class storefront)

**Purpose:** Exact photography / art direction requests so Candy can match the organization quality of top Moroccan and global beauty sites (studied: [SudBio](https://sudbio.ma/fr/), Aesop, Glossier, The Ordinary, BYOMA patterns) without inventing assets in Cursor.

**Rules:** Do not generate substitute product photos in the repo. Keep `assets/` originals untouched. New files should land as founder-supplied photography, then run `npm run assets:optimize`.

**Current library:** 27 images — 22 catalogue / 10 folders + **5 campaign plates** at `assets/` root (hero, 3 category banners, lifestyle unboxing). See `docs/ASSET_REGISTER.md`. Catalogue SKUs still incomplete for a full luxury PDP system.

---

## What world-class sites do with images (and how Candy should)

| Pattern (SudBio / Aesop / Glossier / Ordinary) | Candy adaptation |
|---|---|
| Full-bleed campaign hero | Need a **hero plate** shot with negative space for HTML headline (not text baked into photo) |
| Large **category tiles** (gamme / ritual) | Need 3 consistent **ritual mood** crops (Hammam / Mariée / Cheveux) at same aspect |
| Process / “maison” storytelling | Need 1–3 **atelier / preparation / packing** photos — family-business honest, not fake lab certs |
| Clean packshots on quiet ground | Need **seamless ivory** stills for each SKU + each closed pack |
| Open-box unboxing for conversion | Bridal open is good; need matching **closed front-only** + **top** for all 3 packs |
| Mobile-first social crop | Every hero/category frame must work at **9:16** and **4:5** without cutting Arabic labels |

---

## Priority 0 — blocks “top tier” feel (shoot first)

### H0. Flagship homepage hero plate — **received**
- **Wired:** `assets/Homepage hero.png` → hero plane (`site-media` / `home-hero`)
- **Still optional:** mobile 9:16 crop guide; alternate plate with more negative space for typography if headline ever feels tight

### H1. Three ritual category tiles — **received**
| Tile | Source | Runtime |
|---|---|---|
| Hammam | `Hammam category banner.png` | `category-hammam` |
| Mariée | `Bridal category banner.png` | `category-bridal` |
| Cheveux | `Hair care category banner.png` | `category-hair` |

- Portrait masters (~4:5) already optimized; keep series lighting consistent on any reshoots

### H1b. Lifestyle unboxing — **received**
- **Wired:** `assets/unboxing.png` → `#unboxing` poster (`unboxing-lifestyle`)
- Woman + bridal open — lifestyle unboxing photography

### H2. Closed pack “single branded face” set (P03 + commerce honesty)
For **each** of the three packs:
1. Straight-on **front only** (branded face)
2. ¾ closed
3. Top-down closed lid

Sides must be **plain matte** if that is the physical packaging rule; if current photos show patterned sides, either reshoot or confirm packaging will change.

---

## Priority 1 — catalogue completeness (5-role system)

Each of the **7 products** should eventually have:

| Role | Description |
|---|---|
| `primary` | Sealed packshot, ¾, ivory ground |
| `alternate` | Second angle |
| `contents` | Open jar / texture / powder / oil |
| `detail` | Macro label (Arabic readable) |
| `contextual` | Lifestyle in Moroccan setting (restrained) |

### Gaps today (from audit)

| Product | Have | Still need |
|---|---|---|
| Aker Fassi | primary, contents | alternate, detail, contextual |
| Hair serum | primary, alternate | contents (oil texture), detail, contextual |
| Mchat | primary, contents | alternate, detail, contextual |
| **Naffa** | primary only | **contents, alternate, detail, contextual** (highest SKU gap) |
| Saharan Tabrima | primary, contents | alternate, detail, contextual |
| Sidr | primary, contents | alternate, detail, contextual |
| White Sqala | primary, contents | alternate, detail, contextual |

### Pack role gaps

| Pack | Have | Still need |
|---|---|---|
| Bridal | closed, open, unboxed, editorial | top-down; clean front-only; P03 matched closed/open pair |
| Hammam | closed group, open | top; front-only; unboxed flatlay; editorial |
| Hair care | open, closed-ish trio, editorial | true closed front; top; unboxed |

---

## Priority 2 — storytelling (SudBio “maison” layer, Candy-honest)

Do **not** invent ISO badges or factory claims. Shoot what is true:

1. **Packing the box** — hands placing jars in tissue (bridal or hammam)
2. **Casablanca / atelier atmosphere** — soft window light, kraft, labels — no fake “lab certified” props
3. **Ritual moment** — hammam glove with soap foam *or* hair oil droplets (one strong frame)
4. **Brand lockup still** — wordmark + emblem on print proof / box face for masthead comparison

Optional later: short **loop video** (6–8s) of lid opening for P03 poster fallback — not required for P02.

---

## Priority 3 — packaging / production photography (optional)

Photograph **orthographic reference boards** (phone is fine if square and lit evenly):

- Box exterior: front, back, left, right, top, bottom
- Lid interior
- Each jar: front label + top lid
- Serum bottle: front + side
- Folded kessa with band
- Color checker / grey card in one frame
- Tape measure in one frame for scale (even if provisional)

Also deliver **numeric measurements** in a note (mm): outer box L×W×H, wall thickness, hinge type, jar diameters/heights, bottle footprint, folded mitt.

---

## Art direction checklist (every new photo)

- [ ] Warm ivory / sand / soft zellige bokeh — Candy Board 5 harmony
- [ ] Arabic product name legible; Latin only **candy.**
- [ ] No printed weights, capacities, fake certifications, star ratings in frame
- [ ] No perfume / musk bottles (out of catalogue)
- [ ] Natural proportions — no stretch, no heavy cutouts for homepage
- [ ] Leave negative space for HTML type (never bake the headline into the JPG)
- [ ] Export: full-res JPEG/PNG + keep originals; we will generate WebP

---

## Prompt-ready brief (copy for a photographer)

> Contemporary Moroccan beauty brand **candy.** Soft late-afternoon light, warm ivory stone surface, gentle mashrabiya / zellige blur in background. Cream or burgundy hinged gift carton with a single branded face (candy. + كاندي emblem); other faces plain matte. Amber glass jars with cream labels and Arabic-only product names; optional folded beige kessa mitt for bridal set; olive hair set includes a dropper serum bottle. Accessible-premium, giftable, realistic for a small Casablanca family business — not hyper-luxury resin unboxing. No logos of other brands, no price tags, no medical claims text in scene.

---

## Delivery folder convention (when you send new files)

Place under existing `assets/` folders when the subject matches; otherwise create:

```text
assets/_incoming/
  hero/
  categories/
  packs/<pack-key>/
  products/<product-key>/
  maison/
  tech-refs/
```

Then tell the agent to run `npm run assets:optimize` and update `docs/ASSET_REGISTER.md`.

---

## Acceptance for “world-class”

Homepage can look top-tier when we have at least:

1. ~~H0 hero plate~~ — received  
2. ~~H1 three matched category tiles~~ + lifestyle unboxing — received  
3. H2 closed front-only for all three packs  
4. Naffa contents + detail  
5. One honest maison/packing frame  

Until then, the site will keep using the best available assets from the current 22-file library and stay visually coherent without inventing photography.
