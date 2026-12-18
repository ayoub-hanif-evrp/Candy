import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function TextInput({
  label,
  error,
  hint,
  id,
  className,
  disabled,
  ...props
}: TextInputProps) {
  const inputId = id ?? props.name ?? "field";
  const describedBy = error
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined;

  return (
    <label className="flex flex-col gap-2 text-sm text-espresso">
      <span className="font-medium">{label}</span>
      <input
        id={inputId}
        disabled={disabled}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-11 rounded-[var(--radius-sm)] border bg-surface px-3 text-base text-espresso",
          "placeholder:text-muted/70",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          error ? "border-error" : "border-border",
          disabled && "cursor-not-allowed bg-canvas opacity-70",
          className,
        )}
        {...props}
      />
      {error ? (
        <span id={`${inputId}-error`} className="text-sm text-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span id={`${inputId}-hint`} className="text-sm text-muted">
          {hint}
        </span>
      ) : null}
    </label>
  );
}
