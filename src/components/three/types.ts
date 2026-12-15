import type { ReactNode } from "react";
import type { BoxSceneState } from "@/config/three-scene";

export type BoxExperienceProps = {
  /** Force static SVG poster (test: ?fallback=1). */
  forceFallback?: boolean;
  className?: string;
  labels: {
    open: string;
    close: string;
    reset: string;
    stateClosed: string;
    stateOpening: string;
    stateOpen: string;
    stateClosing: string;
    fallbackTitle: string;
    fallbackDescription: string;
    loading: string;
    hint: string;
  };
};

export type SceneShellProps = {
  forceFallback?: boolean;
  className?: string;
  aspectRatio?: string;
  fallback: ReactNode;
  children: ReactNode;
  loadingLabel: string;
};

export type BoxControllerApi = {
  state: BoxSceneState;
  open: () => void;
  close: () => void;
  reset: () => void;
};

export function stateLabel(
  state: BoxSceneState,
  labels: BoxExperienceProps["labels"],
): string {
  switch (state) {
    case "closed":
      return labels.stateClosed;
    case "opening":
      return labels.stateOpening;
    case "open":
      return labels.stateOpen;
    case "closing":
      return labels.stateClosing;
  }
}
