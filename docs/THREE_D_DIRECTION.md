# 3D direction — P01 technical spike

**Scope:** Engineering proof on `/scene-lab` only. Not the P03 cinematic hero.

## Art direction

- **Product:** Candy-style hinged **kraft mailer** with ivory/blush interior, **berry** brand panel on lid — aligns with subdued packaging decision (`docs/DECISIONS.md`) and refs (2)(10).
- **Ground:** Warm canvas studio disc (`#F3EBDD` / `#F8F3E9` clear color) — no outdoor HDRI drama.
- **Lighting:** Soft key + rose rim + low-intensity fill; `ContactShadows` for grounding. drei `Environment` apartment at low intensity — placeholder until custom HDR.
- **Contents:** Amber jar silhouettes ×2, clear perfume block, linen **glove** — readable at mobile scale, not SKU-accurate geometry.
- **Materials:** Matte kraft, blush interior, berry ink, amber glass, subtle transmission on perfume — procedural `MeshStandardMaterial` / `MeshPhysicalMaterial` in code.

## Shot list (P01)

| Shot | Camera | State | Purpose |
|------|--------|-------|---------|
| Hero closed | `cameras.closed` | `closed` | Default poster-like framing |
| Reveal | `cameras.open` | `opening` → `open` | Lid hinge readability |
| Interior | `cameras.open` | `open` | Show insert + props |

Camera easing: lerp between closed/open presets in `BoxSceneCanvas` based on state.

## Interaction

| Surface | Behavior |
|---------|----------|
| Desktop | Buttons: Open / Close / Reset; state announced via `aria-live` |
| Mobile | `touchAction: pan-y` on canvas — page scroll not blocked |
| `?fallback=1` | Forces `SceneFallback` poster (QA without WebGL) |

## State machine

`closed` → `opening` → `open` → `closing` → `closed`  
Defined in `src/config/three-scene.ts` (`BOX_STATE_MACHINE`) and driven in `BoxExperience.tsx` (~900ms transition timer).

## Reduced motion

When `prefers-reduced-motion: reduce`:

- Lid snaps open/closed (no hinge animation progress loop).
- Canvas `frameloop` prefers `demand` when idle.

## Performance (P01 targets)

- `dpr={[1, 1.75]}` cap for mobile GPU.
- Keep scene lab off home route (code-split).
- Future P03: LOD, Draco-compressed GLB, mobile variant &lt; 1 MB per manifest budget.

## Out of scope (P01)

- Scroll-scrubbed unboxing on homepage
- Physics, confetti, liquid sim
- Brand-accurate label textures / print proofs
- Analytics on WebGL success/failure (add later)

See `docs/3D_ASSET_BRIEF.md` for Blender deliverable that replaces procedural meshes.