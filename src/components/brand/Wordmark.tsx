import { cn } from "@/lib/cn";

type WordmarkProps = {
  className?: string;
  tone?: "brand" | "inverse" | "espresso";
  size?: "sm" | "md" | "lg";
  as?: "span" | "p" | "div";
};

const sizeClass = {
  sm: "text-xl tracking-tight",
  md: "text-2xl tracking-tight",
  lg: "text-3xl md:text-4xl tracking-tight",
} as const;

const toneClass = {
  brand: "text-brand",
  inverse: "text-surface",
  espresso: "text-espresso",
} as const;

/**
 * Provisional typographic wordmark — serif lowercase with terminal period.
 * Not a traced logo; replace with approved SVG when available.
 */
export function Wordmark({
  className,
  tone = "brand",
  size = "md",
  as: Tag = "span",
}: WordmarkProps) {
  return (
    <Tag
      className={cn(
        "font-display font-semibold lowercase leading-none",
        sizeClass[size],
        toneClass[tone],
        className,
      )}
      aria-label="candy."
    >
      candy<span aria-hidden="true">.</span>
    </Tag>
  );
}
