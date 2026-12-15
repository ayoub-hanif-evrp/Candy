import type { AppLocale } from "@/i18n/routing";
import { siteConfig } from "@/config/site";

/** Prices stored as integer minor units (centimes) to avoid float rounding. */
export function formatMad(minorUnits: number, locale: AppLocale): string {
  const major = minorUnits / 100;
  const formatted = new Intl.NumberFormat(locale === "ar" ? "ar-MA" : "fr-MA", {
    minimumFractionDigits: Number.isInteger(major) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(major);

  const suffix = siteConfig.currencyDisplay[locale];
  return `${formatted} ${suffix}`;
}

export function majorToMinor(major: number): number {
  return Math.round(major * 100);
}
