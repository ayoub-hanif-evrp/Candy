import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/cn";

type PriceProps = {
  minorUnits: number;
  locale: AppLocale;
  prefix?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: "text-sm",
  md: "text-base font-medium",
  lg: "text-[1.65rem] font-medium leading-none",
} as const;

export function Price({
  minorUnits,
  locale,
  prefix,
  className,
  size = "md",
}: PriceProps) {
  const formatted = formatMad(minorUnits, locale);

  return (
    <span className={cn("tabular-nums text-brand", sizes[size], className)}>
      {prefix ? `${prefix} ` : null}
      {formatted}
    </span>
  );
}
