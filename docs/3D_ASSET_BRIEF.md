# 3D asset brief — Candy hammam box (production)

**Consumer:** Replace P01 procedural scene in `CandyBoxModel.tsx` with a single GLB while preserving `src/config/three-scene.ts` node names and hinge behavior.

**Target path:** `public/models/candy-hammam-box.glb`  
**Poster fallback (existing):** `public/models/candy-box-poster.svg`

## Scene graph (required node names)

Must match `BOX_SCENE_ASSET_MANIFEST.expectedNodes`:

| Node | Description |
|------|-------------|
| `Box_Base` | Bottom + four walls; interior cavity |
| `Box_Lid_Hinge` | Empty pivot at **back edge** of base opening |
| `Box_Lid` | Lid mesh parented to hinge (rotates +X) |
| `Insert` | Ivory/blush cardboard insert tray |
| `Jar_01`, `Jar_02` | Amber glass jars (hammam oils/creams) |
| `Perfume_01` | Clear glass bottle + cap |
| `Glove` | Hammam glove (folded linen) |

**Hierarchy:**

```text
Scene
└─ Box_Base (+ Insert as child or sibling inside base)
└─ Box_Lid_Hinge (position: back top edge)
   └─ Box_Lid
└─ Jar_01, Jar_02, Perfume_01, Glove (parent to base interior when closed)
```

**Origin:** Base center on ground plane; **Y-up**, right-handed, units **meters**.

## Hinge

- Axis: **X** through back edge (see manifest `hinge.openRadians` ≈ -165°).
- Pivot must NOT be lid geometric center.
- Animated export optional — runtime drives rotation in R3F.

## Geometry quality

- Real-world box ~ **22 × 16 × 7 cm** exterior (manifest procedural uses ~0.22 × 0.16 × 0.07 m).
- **Bevel** all cardboard edges (1–2 mm) — avoid razor-sharp CG boxes.
- Lid thickness ~ 8 mm; wall thickness consistent.
- Jar cylinders: 24+ radial segments; perfume cap separate mesh for future material swaps.

## UVs

- Single UDIM 0–1 per material group minimum.
- **label_lid**, **label_jar_01**, **label_jar_02**, **label_perfume** slots (flat regions) per manifest `labelSlots`.
- Kraft exterior: subtle paper noise normal; interior blush print separate material.

## PBR materials (suggested)

| Material | Base color ref | Roughness | Notes |
|----------|----------------|-----------|-------|
| cardboardExterior | kraft `#C9A57C` | 0.85–0.95 | Matte |
| cardboardInterior | blush `#F5D6DD` | 0.8 | |
| brandPrint | berry `#781D38` | 0.5 | Lid panel |
| jarGlass | amber | 0.2–0.35 | Slight transmission |
| perfumeGlass | clear | 0.1–0.2 | `transmission` if glTF extension used |

## Scale & validation

- Import test in Blender: measure bounding box vs manifest dimensions.
- In app: lid open must not intersect base; jars must not clip insert when `closed`.

## Export

- **glTF 2.0 binary (.glb)**
- Apply transforms; triangulate; merge vertices sensibly
- Textures: PNG/WebP, power-of-two where possible
- **Draco** compression optional for mobile variant (budget `mobileVariantMb` 1 MB)
- No embedded cameras required (app uses manifest `cameras`)

## Budgets (from manifest)

| Metric | Target |
|--------|--------|
| Initial compressed GLB | ≤ 2 MB |
| Mobile variant | ≤ 1 MB |
| Draw calls | Minimize materials (&lt; 12 groups) |

## Licensing

- Meshes and textures must be **original work** or licensed stock with commercial rights.
- No trademarked third-party product shapes copied from reference photos without clearance.

## Integration checklist

1. Drop GLB in `public/models/`.
2. Load via `useGLTF` in new model component; map nodes by name.
3. Retain `BoxExperience` API and `SceneShell` fallback.
4. Update `ASSET_REGISTER.md` status to **approved** when founder signs off.