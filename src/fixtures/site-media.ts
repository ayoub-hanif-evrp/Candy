import type { CatalogueMedia, LocalizedString } from "@/fixtures/catalogue";

function siteMedia(
  id: string,
  alt: LocalizedString,
  sourcePath: string,
  width = 1600,
  height = 1200,
): CatalogueMedia {
  const base = `/images/site/${id}`;
  return {
    role: "editorial",
    src: `${base}.webp`,
    thumbSrc: `${base}-thumb.webp`,
    width,
    height,
    alt,
    sourcePath,
  };
}

/** Homepage campaign plates supplied at assets/ root (Dec 2026). */
export const siteMediaLibrary = {
  hero: siteMedia(
    "category-hammam",
    {
      fr: "Coffret hammam Candy dans un riad ensoleillé",
      ar: "باك الحمام كاندي في رياض مشمس",
    },
    "assets/Candy Hammam Gift Set in Sunlit Riad.png",
    1600,
    900,
  ),
  categoryHammam: siteMedia(
    "category-hammam",
    {
      fr: "Univers Hammam — femme et coffret Candy en riad ensoleillé",
      ar: "عالم الحمام — امرأة وباك كاندي في رياض مشمس",
    },
    "assets/Candy Hammam Gift Set in Sunlit Riad.png",
    1600,
    900,
  ),
  categoryBridal: siteMedia(
    "category-bridal",
    {
      fr: "Univers Mariée — coffret crème, pots et gant kessa Candy",
      ar: "عالم العروس — باك كريمي وأوانٍ وكيس كاندي",
    },
    "assets/Bridal category banner.png",
    1122,
    1402,
  ),
  categoryHair: siteMedia(
    "category-hair",
    {
      fr: "Univers Cheveux — femme et rituel capillaires Candy",
      ar: "عالم الشعر — امرأة وطقس العناية بالشعر كاندي",
    },
    "assets/Moroccan riad hair care collection.png",
    1600,
    900,
  ),
  unboxing: siteMedia(
    "unboxing-lifestyle",
    {
      fr: "Femme ouvrant le coffret Mariée Candy — moment d’unboxing",
      ar: "امرأة تفتح باك العروس كاندي — لحظة فتح العلبة",
    },
    "assets/unboxing.png",
    1600,
    900,
  ),
} as const;

export const categoryBannerByPackId: Record<string, CatalogueMedia> = {
  "hammam-pack": siteMediaLibrary.categoryHammam,
  "bridal-pack": siteMediaLibrary.categoryBridal,
  "hair-care-pack": siteMediaLibrary.categoryHair,
};
