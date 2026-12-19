import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/cn";

type BrandMarkProps = {
  className?: string;
  logoSize?: "sm" | "md" | "lg" | "xl";
  showWord?: boolean;
  priority?: boolean;
  tone?: "brand" | "inverse";
};

/** Official Candy logo only — the mark already contains the wordmark. */
export function BrandMark({
  className,
  logoSize = "md",
  priority = false,
}: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center", className)}>
      <BrandLogo size={logoSize} priority={priority} />
    </span>
  );
}
