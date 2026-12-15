"use client";

import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/cn";

type FadeInProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
};

/**
 * Reduced-motion-aware subtle entrance. Instant when prefers-reduced-motion.
 */
export function FadeIn({ children, className, delayMs = 0 }: FadeInProps) {
  const reduce = usePrefersReducedMotion();

  return (
    <div
      className={cn(
        reduce ? "opacity-100" : "animate-[candy-fade-in_0.7s_ease-out_both]",
        className,
      )}
      style={reduce ? undefined : { animationDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}
