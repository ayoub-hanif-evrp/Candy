import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Option = { value: string; label: string };

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: Option[];
  error?: string;
};

export function Select({
  label,
  options,
  error,
  id,
  className,
  disabled,
  ...props
}: SelectProps) {
  const selectId = id ?? props.name ?? "select";

  return (
    <label className="flex flex-col gap-2 text-sm text-espresso">
      <span className="font-medium">{label}</span>
      <select
        id={selectId}
        disabled={disabled}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${selectId}-error` : undefined}
        className={cn(
          "min-h-11 rounded-[var(--radius-sm)] border bg-surface px-3 text-base text-espresso",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          error ? "border-error" : "border-border",
          disabled && "cursor-not-allowed opacity-70",
          className,
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <span id={`${selectId}-error`} className="text-sm text-error" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}
