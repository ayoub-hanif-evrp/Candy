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
    "home-hero",
    {
      fr: "Coffret Mariée Candy avec pots et gant de hammam — composition hero",
      ar: "باك العروس كاندي مع الأواني وكيس الحمام — صورة البطل",
    },
    "assets/Homepage hero.png",
    1672,
    941,
  ),
  categoryHammam: siteMedia(
    "category-hammam",
    {
      fr: "Univers Hammam — coffret burgundy et quatre préparations Candy",
      ar: "عالم الحمام — باك عنابي وأربع تحضيرات كاندي",
    },
    "assets/Hammam category banner.png",
    1122,
    1402,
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
      fr: "Univers Cheveux — coffret olive, mchat, naffa et sérum Candy",
      ar: "عالم الشعر — باك زيتوني ومشاط ونفة وسيروم كاندي",
    },
    "assets/Hair care category banner.png",
    1122,
    1402,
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
