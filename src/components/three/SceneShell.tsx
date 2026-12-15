"use client";

import { Component, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { SceneShellProps } from "@/components/three/types";

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl"),
    );
  } catch {
    return false;
  }
}

function subscribeWebGL(onStoreChange: () => void) {
  function onLost(event: Event) {
    event.preventDefault();
    onStoreChange();
  }
  window.addEventListener("webglcontextlost", onLost as EventListener, true);
  return () => {
    window.removeEventListener(
      "webglcontextlost",
      onLost as EventListener,
      true,
    );
  };
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function SceneShell({
  forceFallback = false,
  className,
  aspectRatio = "16 / 10",
  fallback,
  children,
  loadingLabel,
}: SceneShellProps) {
  const webgl = useSyncExternalStore(
    subscribeWebGL,
    detectWebGL,
    () => true,
  );
  const ready = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );

  const showFallback = forceFallback || !webgl;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-md)] hairline bg-canvas shadow-[var(--shadow-soft)]",
        className,
      )}
      style={{ aspectRatio }}
    >
      {!ready ? (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-muted">
          {loadingLabel}
        </div>
      ) : showFallback ? (
        fallback
      ) : (
        <CanvasErrorBoundary fallback={fallback}>
          <div className="absolute inset-0">{children}</div>
        </CanvasErrorBoundary>
      )}
    </div>
  );
}
