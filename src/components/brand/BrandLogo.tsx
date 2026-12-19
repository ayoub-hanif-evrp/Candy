import Image from "next/image";
import { cn } from "@/lib/cn";

type BrandLogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  variant?: "full" | "wordmark";
  priority?: boolean;
};

const fullSizeMap = {
  sm: { className: "h-9 w-9", sizes: "36px" },
  md: { className: "h-11 w-11", sizes: "44px" },
  lg: { className: "h-12 w-12 md:h-[3.25rem] md:w-[3.25rem]", sizes: "52px" },
  xl: { className: "h-16 w-16", sizes: "64px" },
  "2xl": { className: "h-24 w-24", sizes: "96px" },
} as const;

const wordmarkSizeMap = {
  sm: { className: "h-8 w-[5.4rem]", sizes: "96px" },
  md: { className: "h-9 w-[6.1rem]", sizes: "112px" },
  lg: { className: "h-10 w-[6.8rem] md:h-11 md:w-[7.4rem]", sizes: "128px" },
  xl: { className: "h-12 w-[8.1rem]", sizes: "144px" },
  "2xl": { className: "h-14 w-[9.5rem]", sizes: "168px" },
} as const;

export function BrandLogo({
  className,
  size = "md",
  variant = "full",
  priority = false,
}: BrandLogoProps) {
  const dim = variant === "wordmark" ? wordmarkSizeMap[size] : fullSizeMap[size];
  const src = variant === "wordmark" ? "/brand/wordmark.webp" : "/brand/logo.webp";

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 overflow-hidden bg-transparent",
        dim.className,
        className,
      )}
    >
      <Image
        src={src}
        alt="candy."
        fill
        priority={priority}
        sizes={dim.sizes}
        className={cn(
          "object-contain",
          variant === "full" && "mix-blend-multiply",
        )}
      />
    </span>
  );
}
