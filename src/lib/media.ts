import type { CatalogueMedia, LocalizedString } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";

export function mediaAlt(
  media: CatalogueMedia | undefined,
  locale: AppLocale,
  fallback: LocalizedString | string,
): string {
  if (media) return media.alt[locale];
  if (typeof fallback === "string") return fallback;
  return fallback[locale];
}

export function mediaSrc(
  media: CatalogueMedia | undefined,
  preferThumb = false,
): string | undefined {
  if (!media) return undefined;
  return preferThumb ? media.thumbSrc : media.src;
}
