import type { AppLocale } from "@/i18n/routing";

export const localeDirection: Record<AppLocale, "ltr" | "rtl"> = {
  fr: "ltr",
  ar: "rtl",
};

export function getDirection(locale: AppLocale): "ltr" | "rtl" {
  return localeDirection[locale];
}
