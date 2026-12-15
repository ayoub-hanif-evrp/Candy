"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { BoxExperienceProps } from "@/components/three/types";

/**
 * Client island for the scene lab.
 * Loads the Three experience only after mount so Server Components never
 * call `ssr:false`, and SSR never evaluates WebGL modules.
 */
export function SceneLabClient(props: BoxExperienceProps) {
  const [Experience, setExperience] = useState<ComponentType<BoxExperienceProps> | null>(
    null,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    import("@/components/three/BoxExperience")
      .then((mod) => {
        if (!cancelled) setExperience(() => mod.BoxExperience);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) {
    return (
      <div
        className="flex min-h-[320px] items-center justify-center rounded-[var(--radius-md)] hairline bg-canvas p-6 text-sm text-muted"
        style={{ aspectRatio: "16 / 10" }}
        role="alert"
      >
        {props.labels.fallbackDescription}
      </div>
    );
  }

  if (!Experience) {
    return (
      <div
        className="flex min-h-[320px] items-center justify-center rounded-[var(--radius-md)] hairline bg-canvas text-sm text-muted"
        style={{ aspectRatio: "16 / 10" }}
        role="status"
      >
        {props.labels.loading}
      </div>
    );
  }

  return <Experience {...props} />;
}
