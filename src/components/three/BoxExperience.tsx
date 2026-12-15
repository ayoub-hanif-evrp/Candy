"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { SceneFallback } from "@/components/three/SceneFallback";
import { SceneShell } from "@/components/three/SceneShell";
import { BoxSceneCanvas } from "@/components/three/BoxSceneCanvas";
import { stateLabel, type BoxExperienceProps } from "@/components/three/types";
import type { BoxSceneState } from "@/config/three-scene";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/cn";

export function BoxExperience({
  forceFallback = false,
  className,
  labels,
}: BoxExperienceProps) {
  const [state, setState] = useState<BoxSceneState>("closed");
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    if (state !== "opening" && state !== "closing") return;

    const timer = window.setTimeout(() => {
      setState((current) =>
        current === "opening" ? "open" : current === "closing" ? "closed" : current,
      );
    }, 900);

    return () => window.clearTimeout(timer);
  }, [state, reducedMotion]);

  function open() {
    if (state === "open" || state === "opening") return;
    if (reducedMotion) {
      setState("open");
      return;
    }
    setState("opening");
  }

  function close() {
    if (state === "closed" || state === "closing") return;
    if (reducedMotion) {
      setState("closed");
      return;
    }
    setState("closing");
  }

  function reset() {
    setState("closed");
  }

  return (
    <div className={cn("space-y-4", className)}>
      <SceneShell
        forceFallback={forceFallback}
        loadingLabel={labels.loading}
        fallback={
          <SceneFallback
            title={labels.fallbackTitle}
            description={labels.fallbackDescription}
          />
        }
      >
        <BoxSceneCanvas state={state} reducedMotion={reducedMotion} />
      </SceneShell>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={open}
          disabled={state === "open" || state === "opening"}
          aria-pressed={state === "open"}
        >
          {labels.open}
        </Button>
        <Button
          variant="secondary"
          onClick={close}
          disabled={state === "closed" || state === "closing"}
        >
          {labels.close}
        </Button>
        <Button variant="text" onClick={reset}>
          {labels.reset}
        </Button>
        <p className="text-sm text-muted" aria-live="polite">
          {stateLabel(state, labels)}
        </p>
      </div>
      <p className="text-xs text-muted">{labels.hint}</p>
    </div>
  );
}
