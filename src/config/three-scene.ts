/**
 * Typed 3D asset contract for Candy box experience.
 * Procedural geometry is P01-only; GLB swap must keep this public API stable.
 */

export const BOX_SCENE_ASSET_MANIFEST = {
  format: "glTF/GLB" as const,
  /** Approximate real-world meters. Origin at box base center on ground. */
  unit: "meters",
  coordinateSystem: "Y-up, right-handed",
  expectedNodes: [
    "Box_Base",
    "Box_Lid_Hinge",
    "Box_Lid",
    "Insert",
    "Jar_01",
    "Jar_02",
    "Perfume_01",
    "Glove",
  ] as const,
  materials: {
    cardboardExterior: "matte kraft paper",
    cardboardInterior: "ivory / blush print",
    brandPrint: "berry ink on kraft",
    jarGlass: "amber glass PBR",
    perfumeGlass: "clear glass PBR",
  },
  labelSlots: ["label_lid", "label_jar_01", "label_jar_02", "label_perfume"],
  /** Hinge rotates about back edge (+Z back), not center. */
  hinge: {
    pivot: "Box_Lid_Hinge",
    axis: "x" as const,
    closedRadians: 0,
    openRadians: -Math.PI * 0.92,
  },
  cameras: {
    closed: {
      position: [0.38, 0.22, 0.36] as [number, number, number],
      target: [0, 0.045, 0] as [number, number, number],
    },
    open: {
      position: [0.42, 0.28, 0.34] as [number, number, number],
      target: [0, 0.04, 0.01] as [number, number, number],
    },
  },
  budgets: {
    initialCompressedSceneMb: 2,
    mobileVariantMb: 1,
  },
  posterKey: "/models/candy-box-poster.svg",
  proceduralSpikeNote:
    "P01 uses procedural meshes. Replace with /models/candy-hammam-box.glb without changing BoxExperience props.",
} as const;

export type BoxSceneNode =
  (typeof BOX_SCENE_ASSET_MANIFEST.expectedNodes)[number];

export type BoxSceneState = "closed" | "opening" | "open" | "closing";

export const BOX_STATE_MACHINE: Record<
  BoxSceneState,
  { next?: BoxSceneState; progress: number }
> = {
  closed: { next: "opening", progress: 0 },
  opening: { next: "open", progress: 0.5 },
  open: { next: "closing", progress: 1 },
  closing: { next: "closed", progress: 0.5 },
};
