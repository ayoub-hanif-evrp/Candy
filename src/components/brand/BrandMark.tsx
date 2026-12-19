"use client";

import { useLocale } from "next-intl";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

type BrandMarkProps = {
  className?: string;
  logoSize?: "sm" | "md" | "lg" | "xl";
  showWord?: boolean;
  priority?: boolean;
  tone?: "brand" | "inverse";
};

/**
 * Header/footer brand: real logo + candy. / كاندي (Ruqaa when Arabic).
 * Wordmark uses Board 5 brand burgundy (not black).
 */
export function BrandMark({
  className,
  logoSize = "lg",
  showWord = true,
  priority = false,
  tone = "brand",
}: BrandMarkProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const word = isAr ? siteConfig.arabicName : siteConfig.name.replace(/\.$/, "");

  return (
    <span className={cn("inline-flex items-center gap-2.5 md:gap-3", className)}>
      <BrandLogo size={logoSize} priority={priority} />
      {showWord ? (
        <span
          className={cn(
            "leading-none",
            tone === "inverse" ? "text-surface" : "text-brand",
            isAr
              ? "text-[1.7rem] font-bold tracking-normal md:text-[2.05rem]"
              : "font-display text-2xl font-semibold lowercase tracking-tight md:text-[1.75rem]",
          )}
          style={
            isAr
              ? { fontFamily: "var(--font-ruqaa), var(--font-cairo), serif" }
              : undefined
          }
          lang={isAr ? "ar" : "fr"}
        >
          {word}
          {!isAr ? <span aria-hidden>.</span> : null}
        </span>
      ) : null}
    </span>
  );
}
