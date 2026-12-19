import Image from "next/image";
import { cn } from "@/lib/cn";

type BrandLogoProps = {
  className?: string;
  /** Visual height of the mark */
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  priority?: boolean;
};

const sizeMap = {
  sm: { className: "h-9 w-9", sizes: "36px" },
  md: { className: "h-11 w-11 md:h-12 md:w-12", sizes: "48px" },
  lg: { className: "h-12 w-12 md:h-14 md:w-14", sizes: "56px" },
  xl: { className: "h-14 w-14 md:h-16 md:w-16", sizes: "64px" },
  "2xl": { className: "h-28 w-28 md:h-32 md:w-32", sizes: "128px" },
} as const;

/**
 * Real candy. brand mark from assets/logo.jpeg → public/brand/.
 * Prefer this over the typographic Wordmark in chrome.
 */
export function BrandLogo({
  className,
  size = "md",
  priority = false,
}: BrandLogoProps) {
  const dim = sizeMap[size];
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 overflow-hidden rounded-sm",
        dim.className,
        className,
      )}
    >
      <Image
        src="/brand/logo.webp"
        alt="candy."
        fill
        priority={priority}
        sizes={dim.sizes}
        className="object-contain"
      />
    </span>
  );
}
