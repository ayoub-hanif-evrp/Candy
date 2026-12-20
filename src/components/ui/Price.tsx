import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/cn";

type PriceProps = {
  minorUnits: number;
  locale: AppLocale;
  prefix?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  block?: boolean;
};

const sizes = {
  sm: "text-sm",
  md: "text-base font-medium",
  lg: "text-[1.45rem] font-medium leading-none md:text-[1.75rem]",
} as const;

export function Price({
  minorUnits,
  locale,
  prefix,
  className,
  size = "md",
  block = false,
}: PriceProps) {
  const formatted = formatMad(minorUnits, locale);
  const Tag = block ? "p" : "span";

  return (
    <Tag className={cn("tabular-nums text-brand", sizes[size], className)}>
      {prefix ? `${prefix} ` : null}
      {formatted}
    </Tag>
  );
}
