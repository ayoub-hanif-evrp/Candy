"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

type QuantityStepperProps = {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  label: string;
  decreaseLabel: string;
  increaseLabel: string;
  className?: string;
};

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  label,
  decreaseLabel,
  increaseLabel,
  className,
}: QuantityStepperProps) {
  const id = useId();
  const clamped = Math.min(max, Math.max(min, value));

  function set(next: number) {
    onChange(Math.min(max, Math.max(min, next)));
  }

  return (
    <div className={cn("inline-flex flex-col gap-2", className)}>
      <span id={id} className="text-sm font-medium text-espresso">
        {label}
      </span>
      <div
        className="inline-flex items-center hairline rounded-[var(--radius-sm)] bg-surface"
        role="group"
        aria-labelledby={id}
      >
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center text-lg text-espresso hover:bg-blush/40 disabled:opacity-40"
          onClick={() => set(clamped - 1)}
          disabled={clamped <= min}
          aria-label={decreaseLabel}
        >
          −
        </button>
        <output
          className="min-w-12 text-center text-base font-medium tabular-nums"
          aria-live="polite"
        >
          {clamped}
        </output>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center text-lg text-espresso hover:bg-blush/40 disabled:opacity-40"
          onClick={() => set(clamped + 1)}
          disabled={clamped >= max}
          aria-label={increaseLabel}
        >
          +
        </button>
      </div>
    </div>
  );
}
