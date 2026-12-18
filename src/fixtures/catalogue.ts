/**
 * Authoritative launch catalogue fixtures.
 * Prices are provisional placeholders — override anytime in Admin → Catalogue.
 * No fragrance SKUs.
 */

export type FixtureAvailability = "preview" | "unverified";

export type LocalizedString = {
  fr: string;
  ar: string;
};

export type ProductCategory = "body" | "hair";

export type MediaRole =
  | "primary"
  | "alternate"
  | "contents"
  | "detail"
  | "contextual"
  | "closed"
  | "open"
  | "top"
  | "unboxed"
  | "editorial";

export type CatalogueMedia = {
  role: MediaRole;
  /** Runtime path under public/, e.g. /images/products/... */
  src: string;
  thumbSrc: string;
  width: number;
  height: number;
  alt: LocalizedString;
  sourcePath: string;
};

export type ProductFixture = {
  id: string;
  slug: string;
  kind: "product";
  title: LocalizedString;
  shortDescription: LocalizedString;
  category: ProductCategory;
  sourceFolder: string;
  /** Integer centimes MAD — omit when unconfirmed. */
  priceMinor?: number;
  availability: FixtureAvailability;
  media: CatalogueMedia[];
};

export type PackFixture = {
  id: string;
  slug: string;
  kind: "pack";
  title: LocalizedString;
  /** Neutral public name when internal folder name is claim-sensitive. */
  publicTitle: LocalizedString;
  shortDescription: LocalizedString;
  sourceFolder: string;
  /** Canonical product IDs in founder recipe order. */
  componentIds: string[];
  /** Non-saleable gift accessories (e.g. kessa-glove). */
  giftIds?: string[];
  priceMinor?: number;
  availability: FixtureAvailability;
  accent: "berry" | "blush" | "sage";
  media: CatalogueMedia[];
};

export type AccessoryFixture = {
  id: "kessa-glove";
  kind: "accessory";
  title: LocalizedString;
  shortDescription: LocalizedString;
  saleable: false;
};

export type CollectionFixture = {
  id: string;
  slug: string;
  title: LocalizedString;
  shortDescription: LocalizedString;
  accent: "berry" | "terracotta" | "sage" | "blush";
  /** Pack id this collection tile represents. */
  packId: string;
  href: string;
};

function media(
  role: MediaRole,
  entityId: string,
  kind: "product" | "pack",
  alt: LocalizedString,
  sourcePath: string,
  width = 1200,
  height = 1500,
): CatalogueMedia {
  const folder = kind === "pack" ? "packs" : "products";
  const base = `/images/${folder}/${entityId}/${entityId}-${role}`;
  return {
    role,
    src: `${base}.webp`,
    thumbSrc: `${base}-thumb.webp`,
    width,
    height,
    alt,
    sourcePath,
  };
}

export const accessories: AccessoryFixture[] = [
  {
    id: "kessa-glove",
    kind: "accessory",
    title: {
      fr: "Gant de hammam (kessa)",
      ar: "كيس الحمام",
    },
    shortDescription: {
      fr: "Offert avec le coffret Mariée — non vendu séparément.",
      ar: "هدية مع باك العروس — غير معروض للبيع بمفرده.",
    },
    saleable: false,
  },
];

export const products: ProductFixture[] = [
  {
    id: "aker-fassi-scrub",
    slug: "gommage-aker-fassi",
    kind: "product",
    title: {
      fr: "Gommage à l'Aker Fassi",
      ar: "كوماج بالعكر الفاسي",
    },
    shortDescription: {
      fr: "Gommage rouge au pigment d’aker fassi — peaux mates après le hammam, grain fin, parfum d’épice douce.",
      ar: "كوماج أحمر بصبغة العكر الفاسي — لبشرة ناعمة بعد الحمام، حبيبات دقيقة ونفحة بهارات خفيفة.",
    },
    category: "body",
    sourceFolder: "Aker Fassi scrub",
    priceMinor: 9500,
    availability: "preview",
    media: [
      media(
        "primary",
        "aker-fassi-scrub",
        "product",
        {
          fr: "Pot ambré scellé — gommage Aker Fassi Candy",
          ar: "علبة كهرمانية مغلقة — كوماج العكر الفاسي كاندي",
        },
        "assets/Aker Fassi scrub/Sealed burgundy scrub in amber jar-1.png",
      ),
      media(
        "contents",
        "aker-fassi-scrub",
        "product",
        {
          fr: "Pot ouvert montrant la texture du gommage Aker Fassi",
          ar: "علبة مفتوحة تُظهر قوام كوماج العكر الفاسي",
        },
        "assets/Aker Fassi scrub/Open Aker Fassi scrub jar-2.png",
      ),
    ],
  },
  {
    id: "hair-serum",
    slug: "serum-huiles-naturelles",
    kind: "product",
    title: {
      fr: "Sérum aux huiles naturelles",
      ar: "سيروم الزيوت الطبيعية",
    },
    shortDescription: {
      fr: "Sérum compte-gouttes aux huiles végétales — brillance, souplesse, quelques gouttes sur longueurs et pointes.",
      ar: "سيروم بقطّارة من زيوت نباتية — لمعان ومرونة، قطرات قليلة على الأطوال والأطراف.",
    },
    category: "hair",
    sourceFolder: "Hair Serum",
    priceMinor: 14900,
    availability: "preview",
    media: [
      media(
        "primary",
        "hair-serum",
        "product",
        {
          fr: "Flacon ambré de sérum aux huiles naturelles Candy",
          ar: "زجاجة كهرمانية لسيروم الزيوت الطبيعية كاندي",
        },
        "assets/Hair Serum/CANDY Amber Hair Serum Bottle.png",
      ),
      media(
        "alternate",
        "hair-serum",
        "product",
        {
          fr: "Sérum Candy avec gouttes dorées",
          ar: "سيروم كاندي مع قطرات ذهبية",
        },
        "assets/Hair Serum/Candy Hair Serum with Golden Droplets.png",
      ),
    ],
  },
  {
    id: "mchat",
    slug: "mchat-indien",
    kind: "product",
    title: {
      fr: "Mchat indien",
      ar: "المشاط الهندي",
    },
    shortDescription: {
      fr: "Mashat aux herbes — pâte rituel pour nourrir le cuir chevelu et densifier le geste du soin.",
      ar: "مشاط بالأعشاب — عجينة طقسية لتغذية فروة الرأس وإثراء روتين العناية.",
    },
    category: "hair",
    sourceFolder: "Mchat hair preparation",
    priceMinor: 11500,
    availability: "preview",
    media: [
      media(
        "primary",
        "mchat",
        "product",
        {
          fr: "Pot scellé — mchat indien Candy",
          ar: "علبة مغلقة — المشاط الهندي كاندي",
        },
        "assets/Mchat hair preparation/CANDY TR09 Indian mashat herbal jar-1.png",
      ),
      media(
        "contents",
        "mchat",
        "product",
        {
          fr: "Pot ouvert — texture du mchat",
          ar: "علبة مفتوحة — قوام المشاط",
        },
        "assets/Mchat hair preparation/Opened TR09 Candy Mashat powder jar-2.png",
      ),
    ],
  },
  {
    id: "naffa",
    slug: "naffa-cheveux",
    kind: "product",
    title: {
      fr: "Naffa pour les cheveux",
      ar: "النفة للشعر",
    },
    shortDescription: {
      fr: "Naffa traditionnelle — soin capillaire dense, à appliquer avant lavage pour un effet enveloppant.",
      ar: "نفة تقليدية — عناية كثيفة للشعر، تُوضع قبل الغسل لإحاطة الشعر بلطف.",
    },
    category: "hair",
    sourceFolder: "Naffa hair preparation",
    priceMinor: 8900,
    availability: "preview",
    media: [
      media(
        "primary",
        "naffa",
        "product",
        {
          fr: "Pot ambré scellé — naffa Candy",
          ar: "علبة كهرمانية مغلقة — النفة كاندي",
        },
        "assets/Naffa hair preparation/Sealed amber jar with Arabic label.png",
      ),
    ],
  },
  {
    id: "saharan-tabrima",
    slug: "tabrima-sahraouie",
    kind: "product",
    title: {
      fr: "Tabrima sahraouie",
      ar: "التبريمة الصحراوية",
    },
    shortDescription: {
      fr: "Tabrima saharienne — poudre dorée pour le rituel corps, texture fine et teinte chaude du désert.",
      ar: "التبريمة الصحراوية — مسحوق ذهبي لطقس الجسم، قوام ناعم ولون دافئ من الصحراء.",
    },
    category: "body",
    sourceFolder: "Saharan Tabrima",
    priceMinor: 12500,
    availability: "preview",
    media: [
      media(
        "primary",
        "saharan-tabrima",
        "product",
        {
          fr: "Pot ambré scellé — Tabrima sahraouie Candy",
          ar: "علبة كهرمانية مغلقة — التبريمة الصحراوية كاندي",
        },
        "assets/Saharan Tabrima/Sealed Saharan Tabrima Amber Jar-1.png",
      ),
      media(
        "contents",
        "saharan-tabrima",
        "product",
        {
          fr: "Pot ouvert — poudre dorée de Tabrima",
          ar: "علبة مفتوحة — مسحوق التبريمة الذهبي",
        },
        "assets/Saharan Tabrima/Open Tabrima Jar with Golden Powder-2.png",
      ),
    ],
  },
  {
    id: "sidr",
    slug: "poudre-de-sidr",
    kind: "product",
    title: {
      fr: "Poudre de sidr",
      ar: "مسحوق السدر",
    },
    shortDescription: {
      fr: "Poudre de feuilles de sidr — lavage doux traditionnel, vendue seule (hors coffrets).",
      ar: "مسحوق أوراق السدر — غسيل تقليدي لطيف، يُباع بمفرده (خارج الباكات).",
    },
    category: "hair",
    sourceFolder: "Sidr powder",
    priceMinor: 7900,
    availability: "preview",
    media: [
      media(
        "primary",
        "sidr",
        "product",
        {
          fr: "Pot ambré scellé — poudre de sidr Candy",
          ar: "علبة كهرمانية مغلقة — مسحوق السدر كاندي",
        },
        "assets/Sidr powder/Sealed amber jar of sidr powder-3.png",
      ),
      media(
        "contents",
        "sidr",
        "product",
        {
          fr: "Pot ouvert de sidr avec cuillère en bois",
          ar: "علبة سدر مفتوحة مع ملعقة خشبية",
        },
        "assets/Sidr powder/Open Sidr Powder Jar with Wooden Spoon-4.png",
      ),
    ],
  },
  {
    id: "white-sqala",
    slug: "sqala-blanche",
    kind: "product",
    title: {
      fr: "Sqala blanche",
      ar: "السقلة البيضاء",
    },
    shortDescription: {
      fr: "Sqala blanche — poudre ivoire pour clarifier et lisser la peau dans le geste hammam.",
      ar: "السقلة البيضاء — مسحوق عاجي لتنقية ونعومة البشرة ضمن طقس الحمام.",
    },
    category: "body",
    sourceFolder: "White Sqala",
    priceMinor: 9900,
    availability: "preview",
    media: [
      media(
        "primary",
        "white-sqala",
        "product",
        {
          fr: "Pot scellé — sqala blanche Candy",
          ar: "علبة مغلقة — السقلة البيضاء كاندي",
        },
        "assets/White Sqala/Sealed CANDY White Sqala jar-1.png",
      ),
      media(
        "contents",
        "white-sqala",
        "product",
        {
          fr: "Pot ouvert — texture ivoire de la sqala",
          ar: "علبة مفتوحة — قوام السقلة العاجي",
        },
        "assets/White Sqala/Opened White Sqala Jar with Ivory Powder-2.png",
      ),
    ],
  },
];

export const packs: PackFixture[] = [
  {
    id: "hammam-pack",
    slug: "coffret-hammam-marocain",
    kind: "pack",
    title: {
      fr: "Coffret Hammam marocain",
      ar: "باك الحمام المغربي",
    },
    publicTitle: {
      fr: "Coffret Hammam marocain",
      ar: "باك الحمام المغربي",
    },
    shortDescription: {
      fr: "Le hammam en une boîte : Tabrima, Naffa, Sqala blanche et gommage Aker Fassi — corps, texture, rituel.",
      ar: "الحمام في علبة واحدة: التبريمة والنفة والسقلة البيضاء وكوماج العكر الفاسي — جسم وقوام وطقس.",
    },
    sourceFolder: "باك الحمام المغربي",
    componentIds: [
      "saharan-tabrima",
      "naffa",
      "white-sqala",
      "aker-fassi-scrub",
    ],
    priceMinor: 38900,
    availability: "preview",
    accent: "berry",
    media: [
      media(
        "closed",
        "hammam-pack",
        "pack",
        {
          fr: "Coffret hammam Candy fermé avec quatre pots",
          ar: "باك الحمام كاندي مغلق مع أربعة أوانٍ",
        },
        "assets/باك الحمام المغربي/CANDY Moroccan hammam gift set-2.png",
        1600,
        2000,
      ),
      media(
        "open",
        "hammam-pack",
        "pack",
        {
          fr: "Coffret hammam ouvert — quatre préparations",
          ar: "باك الحمام مفتوح — أربع تحضيرات",
        },
        "assets/باك الحمام المغربي/Burgundy hammam box with four jars-1.png",
        1600,
        2000,
      ),
    ],
  },
  {
    id: "bridal-pack",
    slug: "coffret-mariee",
    kind: "pack",
    title: {
      fr: "Coffret Mariée",
      ar: "باك العروس",
    },
    publicTitle: {
      fr: "Coffret Mariée",
      ar: "باك العروس",
    },
    shortDescription: {
      fr: "Cinq soins corps et cheveux, plus un gant kessa offert — le rituel mariée complet, prêt à offrir.",
      ar: "خمس عناية للجسم والشعر مع كيس حمام هدية — طقس العروس كاملاً وجاهزاً للإهداء.",
    },
    sourceFolder: "باك العروس",
    componentIds: [
      "saharan-tabrima",
      "naffa",
      "white-sqala",
      "aker-fassi-scrub",
      "mchat",
    ],
    giftIds: ["kessa-glove"],
    priceMinor: 52900,
    availability: "preview",
    accent: "blush",
    media: [
      media(
        "closed",
        "bridal-pack",
        "pack",
        {
          fr: "Coffret Mariée Candy avec pots et gant kessa",
          ar: "باك العروس كاندي مع الأواني وكيس الحمام",
        },
        "assets/باك العروس/Moroccan Beauty Box with Kessa Mitt-2.png",
        1600,
        2000,
      ),
      media(
        "open",
        "bridal-pack",
        "pack",
        {
          fr: "Coffret Mariée ouvert — cinq pots et gant",
          ar: "باك العروس مفتوح — خمسة أوانٍ وكيس",
        },
        "assets/باك العروس/Moroccan bridal gift box with kessa-1.png",
        1600,
        2000,
      ),
      media(
        "unboxed",
        "bridal-pack",
        "pack",
        {
          fr: "Déballage du coffret Mariée avec gant",
          ar: "فتح باك العروس مع الكيس",
        },
        "assets/باك العروس/CANDY Moroccan skincare unboxing with mitt-3.png",
        1600,
        2000,
      ),
      media(
        "editorial",
        "bridal-pack",
        "pack",
        {
          fr: "Rituel Mariée Candy en lumière de riad",
          ar: "طقس العروس كاندي في ضوء الرياض",
        },
        "assets/باك العروس/Moroccan Bridal Ritual in Sunlit Riad-4.png",
        1600,
        2000,
      ),
    ],
  },
  {
    id: "hair-care-pack",
    slug: "coffret-rituel-cheveux",
    kind: "pack",
    title: {
      fr: "Coffret Rituel cheveux",
      ar: "باك العناية بالشعر",
    },
    publicTitle: {
      fr: "Coffret Rituel cheveux",
      ar: "باك العناية بالشعر",
    },
    shortDescription: {
      fr: "Trio cheveux : Mchat, sérum aux huiles et Naffa — nourrir, envelopper, finir en brillance.",
      ar: "ثلاثي الشعر: المشاط وسيروم الزيوت والنفة — تغذية وإحاطة ولمسة لمعان.",
    },
    sourceFolder: "باك تساقط الشعر",
    componentIds: ["mchat", "hair-serum", "naffa"],
    priceMinor: 32900,
    availability: "preview",
    accent: "sage",
    media: [
      media(
        "open",
        "hair-care-pack",
        "pack",
        {
          fr: "Coffret cheveux ouvert — mchat, naffa et sérum",
          ar: "باك الشعر مفتوح — مشاط ونفة وسيروم",
        },
        "assets/باك تساقط الشعر/Open olive Moroccan hair care gift box-1.png",
        1600,
        2000,
      ),
      media(
        "closed",
        "hair-care-pack",
        "pack",
        {
          fr: "Trio cheveux Candy dans un écrin olive",
          ar: "ثلاثي العناية بالشعر كاندي في علبة زيتونية",
        },
        "assets/باك تساقط الشعر/Candy Hair Care Trio in Olive Box-2.png",
        1600,
        2000,
      ),
      media(
        "editorial",
        "hair-care-pack",
        "pack",
        {
          fr: "Rituel sérum et préparations capillaires Candy",
          ar: "طقس السيروم وتحضيرات الشعر كاندي",
        },
        "assets/باك تساقط الشعر/Moroccan Riad Hair Serum Ritual.png",
        1600,
        2000,
      ),
    ],
  },
];

/** Collection tiles map 1:1 to the three real packs — no fragrance tile. */
export const collections: CollectionFixture[] = [
  {
    id: "col-hammam",
    slug: "hammam",
    title: { fr: "Hammam", ar: "الحمام المغربي" },
    shortDescription: {
      fr: "Le coffret hammam — quatre rituels corporels.",
      ar: "باك الحمام — أربعة طقوس للجسم.",
    },
    accent: "berry",
    packId: "hammam-pack",
    href: "/collections/hammam",
  },
  {
    id: "col-bridal",
    slug: "mariee",
    title: { fr: "Mariée", ar: "العروس" },
    shortDescription: {
      fr: "Le coffret Mariée — cinq soins et un gant offert.",
      ar: "باك العروس — خمس عناية وكيس هدية.",
    },
    accent: "blush",
    packId: "bridal-pack",
    href: "/collections/mariee",
  },
  {
    id: "col-hair",
    slug: "cheveux",
    title: { fr: "Cheveux", ar: "العناية بالشعر" },
    shortDescription: {
      fr: "Le coffret rituel cheveux — trois préparations.",
      ar: "باك روتين الشعر — ثلاث تحضيرات.",
    },
    accent: "sage",
    packId: "hair-care-pack",
    href: "/collections/cheveux",
  },
];

/** @deprecated P01 fragrance / invented boxes — kept empty intentionally. */
export const obsoleteProductIds = [
  "box-hammam",
  "box-sahara",
  "box-musk",
  "prod-tabrima",
  "prod-aker",
  "prod-ghassoul",
  "col-fragrance",
  "col-sahara",
] as const;
