/**
 * Preview fixtures only — not verified inventory, pricing, or claims.
 * Replace via the catalogue adapter when a backend exists.
 */

export type FixtureAvailability = "preview" | "unverified";

export type LocalizedString = {
  fr: string;
  ar: string;
};

export type ProductFixture = {
  id: string;
  slug: string;
  title: LocalizedString;
  shortDescription: LocalizedString;
  /** Integer minor units (centimes MAD). */
  priceMinor: number;
  imageKey: string;
  availability: FixtureAvailability;
  kind: "product" | "box";
};

export type CollectionFixture = {
  id: string;
  slug: string;
  title: LocalizedString;
  shortDescription: LocalizedString;
  accent: "berry" | "terracotta" | "sage" | "blush";
  /** Lowest preview price in the collection, minor units. */
  fromPriceMinor: number;
  imageKey: string;
};

export const products: ProductFixture[] = [
  {
    id: "box-hammam",
    slug: "candy-hammam",
    title: {
      fr: "Candy Hammam",
      ar: "كاندي حمام",
    },
    shortDescription: {
      fr: "Essentiels hammam dans un mailer kraft — aperçu.",
      ar: "أساسيات الحمام في علبة كرافت — معاينة.",
    },
    priceMinor: 14900,
    imageKey: "box-hammam",
    availability: "preview",
    kind: "box",
  },
  {
    id: "box-sahara",
    slug: "candy-sahara",
    title: {
      fr: "Candy Sahara",
      ar: "كاندي صحراء",
    },
    shortDescription: {
      fr: "Éclat désertique — Tabrima et soins sahariens.",
      ar: "توهج صحراوي — تبريمة وعناية صحراوية.",
    },
    priceMinor: 22900,
    imageKey: "box-sahara",
    availability: "preview",
    kind: "box",
  },
  {
    id: "box-musk",
    slug: "candy-musk",
    title: {
      fr: "Candy Musk",
      ar: "كاندي مسك",
    },
    shortDescription: {
      fr: "Coffret fragrance — musc et notes orientales.",
      ar: "صندوق عطور — مسك ونفحات شرقية.",
    },
    priceMinor: 14900,
    imageKey: "box-musk",
    availability: "preview",
    kind: "box",
  },
  {
    id: "prod-tabrima",
    slug: "tabrima-saharawiya",
    title: {
      fr: "Tabrima Sahraouia",
      ar: "التبريمة الصحراوية",
    },
    shortDescription: {
      fr: "Préparation traditionnelle — disponibilité à confirmer.",
      ar: "تحضير تقليدي — التوفر قيد التأكيد.",
    },
    priceMinor: 5900,
    imageKey: "prod-tabrima",
    availability: "unverified",
    kind: "product",
  },
  {
    id: "prod-aker",
    slug: "aker-fassi-scrub",
    title: {
      fr: "Gommage Aker Fassi",
      ar: "كوماج بالعكر الفاسي",
    },
    shortDescription: {
      fr: "Gommage sensoriel — données de prévisualisation.",
      ar: "تقشير حسي — بيانات معاينة.",
    },
    priceMinor: 6900,
    imageKey: "prod-aker",
    availability: "unverified",
    kind: "product",
  },
  {
    id: "prod-ghassoul",
    slug: "ghassoul",
    title: {
      fr: "Ghassoul marocain",
      ar: "الغاسول المغربي",
    },
    shortDescription: {
      fr: "Argile rituelle — aperçu catalogue.",
      ar: "طين طقسي — معاينة الكتالوج.",
    },
    priceMinor: 4900,
    imageKey: "prod-ghassoul",
    availability: "unverified",
    kind: "product",
  },
];

export const collections: CollectionFixture[] = [
  {
    id: "col-hammam",
    slug: "hammam",
    title: { fr: "Hammam", ar: "حمام" },
    shortDescription: {
      fr: "Savon beldi, gant et rituels de hammam.",
      ar: "صابون بلدي وقفاز وطقوس الحمام.",
    },
    accent: "berry",
    fromPriceMinor: 14900,
    imageKey: "col-hammam",
  },
  {
    id: "col-sahara",
    slug: "sahara",
    title: { fr: "Sahara", ar: "صحراء" },
    shortDescription: {
      fr: "Tabrima, sqala et éclat désertique.",
      ar: "تبريمة وصقلة وتوهج صحراوي.",
    },
    accent: "terracotta",
    fromPriceMinor: 22900,
    imageKey: "col-sahara",
  },
  {
    id: "col-hair",
    slug: "hair",
    title: { fr: "Cheveux", ar: "الشعر" },
    shortDescription: {
      fr: "Henné, machat et soins botaniques.",
      ar: "حناء ومشاط وعناية نباتية.",
    },
    accent: "sage",
    fromPriceMinor: 22900,
    imageKey: "col-hair",
  },
  {
    id: "col-fragrance",
    slug: "fragrance",
    title: { fr: "Parfums", ar: "عطور" },
    shortDescription: {
      fr: "Muscs, oud et notes orientales.",
      ar: "مسك وعود ونفحات شرقية.",
    },
    accent: "blush",
    fromPriceMinor: 14900,
    imageKey: "col-fragrance",
  },
];
