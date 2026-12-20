import type { LocalizedString, ProductFixture } from "@/fixtures/catalogue";

export type ProductStory = {
  heading: LocalizedString;
  body: LocalizedString;
  mediaRole: "contents" | "alternate" | "detail";
};

export type ProductDetailCopy = {
  about?: LocalizedString;
  texture?: LocalizedString;
  usage?: LocalizedString;
  story?: ProductStory;
  complements: string[];
};

/**
 * Distinct PDP copy. Only verified catalogue facts — no invented
 * ingredients, medical claims, or stock quantities.
 */
export const productDetailCopy: Record<string, ProductDetailCopy> = {
  "aker-fassi-scrub": {
    about: {
      fr: "Gommage rouge au pigment d’aker fassi, grain fin, pensé pour le geste hammam à la maison.",
      ar: "كوماج أحمر بصبغة العكر الفاسي، حبيبات دقيقة، مُعدّ لطقس الحمام في البيت.",
    },
    texture: {
      fr: "La photographie du pot ouvert montre une texture pâteuse rouge, visible dès l’ouverture.",
      ar: "صورة العلبة المفتوحة تُظهر قواماً أحمر عجينياً، واضحاً عند الفتح.",
    },
    usage: {
      fr: "À intégrer au rituel corps après le hammam. Les indications précises figurent sur l’étiquette.",
      ar: "يُدخل في طقس الجسم بعد الحمام. التفاصيل الدقيقة على ملصق المنتج.",
    },
    story: {
      heading: {
        fr: "Au cœur de la préparation",
        ar: "في قلب التحضير",
      },
      body: {
        fr: "Le pot ouvert révèle la couleur et le grain du gommage. C’est cette texture, plus que l’emballage, qui identifie la préparation Aker Fassi.",
        ar: "العلبة المفتوحة تكشف لون الكوماج وحبيباته. هذا القوام، أكثر من التغليف، يميّز تحضير العكر الفاسي.",
      },
      mediaRole: "contents",
    },
    complements: ["saharan-tabrima", "white-sqala"],
  },
  "hair-serum": {
    about: {
      fr: "Sérum compte-gouttes aux huiles végétales, destiné aux longueurs et aux pointes.",
      ar: "سيروم بقطّارة من زيوت نباتية، مخصّص للأطوال والأطراف.",
    },
    texture: {
      fr: "La photographie alterne le flacon ambré et les gouttes dorées du sérum.",
      ar: "الصور تعرض الزجاجة الكهرمانية وقطرات السيروم الذهبية.",
    },
    usage: {
      fr: "Quelques gouttes sur longueurs et pointes. Suivez les indications de l’étiquette.",
      ar: "قطرات قليلة على الأطوال والأطراف. اتبعوا تعليمات الملصق.",
    },
    story: {
      heading: {
        fr: "La goutte et le flacon",
        ar: "القطرة والزجاجة",
      },
      body: {
        fr: "Le compte-gouttes permet d’observer la texture huileuse avant l’application sur les longueurs.",
        ar: "القطّارة تتيح رؤية القوام الزيتي قبل وضعه على الأطوال.",
      },
      mediaRole: "alternate",
    },
    complements: ["mchat", "naffa"],
  },
  mchat: {
    about: {
      fr: "Mashat aux herbes — pâte de rituel capillaire, présentée en pot scellé puis ouvert.",
      ar: "مشاط بالأعشاب — عجينة لطقس الشعر، تُعرض في علبة مغلقة ثم مفتوحة.",
    },
    texture: {
      fr: "Le pot ouvert montre la préparation, plus dense qu’une poudre sèche.",
      ar: "العلبة المفتوحة تُظهر التحضير، أكثف من مسحوق جاف.",
    },
    usage: {
      fr: "Préparation de soin capillaire à intégrer au rituel maison. Les détails d’application sont sur l’étiquette.",
      ar: "تحضير لعناية الشعر يُدخل في الطقس المنزلي. تفاصيل الاستعمال على الملصق.",
    },
    story: {
      heading: {
        fr: "La pâte du mashat",
        ar: "عجينة المشاط",
      },
      body: {
        fr: "La photographie du pot ouvert laisse voir la préparation telle qu’elle se présente une fois le couvercle retiré.",
        ar: "صورة العلبة المفتوحة تُظهر التحضير كما يبدو بعد رفع الغطاء.",
      },
      mediaRole: "contents",
    },
    complements: ["naffa", "hair-serum"],
  },
  naffa: {
    about: {
      fr: "Naffa traditionnelle, soin capillaire dense, présentée en pot ambré scellé.",
      ar: "نفة تقليدية، عناية كثيفة للشعر، في علبة كهرمانية مغلقة.",
    },
    usage: {
      fr: "À appliquer avant le lavage, selon les indications de l’étiquette.",
      ar: "تُوضع قبل الغسل وفق تعليمات الملصق.",
    },
    complements: ["mchat", "hair-serum"],
  },
  "saharan-tabrima": {
    about: {
      fr: "Tabrima saharienne — poudre pour le rituel corps, teinte chaude et grain fin.",
      ar: "التبريمة الصحراوية — مسحوق لطقس الجسم، لون دافئ وقوام ناعم.",
    },
    texture: {
      fr: "Le pot ouvert montre une poudre dorée, différente de la pâte du gommage.",
      ar: "العلبة المفتوحة تُظهر مسحوقاً ذهبياً، مختلفاً عن عجينة الكوماج.",
    },
    usage: {
      fr: "Préparation du rituel corps. Les indications précises figurent sur l’étiquette.",
      ar: "تحضير لطقس الجسم. التفاصيل الدقيقة على ملصق المنتج.",
    },
    story: {
      heading: {
        fr: "La poudre dorée",
        ar: "المسحوق الذهبي",
      },
      body: {
        fr: "Ouverte, la Tabrima se lit d’abord par sa couleur et son grain — une poudre, non une crème.",
        ar: "عند الفتح تُقرأ التبريمة أولاً من لونها وحبيباتها — مسحوق وليست كريماً.",
      },
      mediaRole: "contents",
    },
    complements: ["white-sqala", "aker-fassi-scrub"],
  },
  sidr: {
    about: {
      fr: "Poudre de feuilles de sidr — lavage traditionnel, vendue seule, hors coffrets.",
      ar: "مسحوق أوراق السدر — غسيل تقليدي، يُباع بمفرده خارج الباكات.",
    },
    texture: {
      fr: "Le pot ouvert, avec la cuillère en bois, montre une poudre de lavage plutôt qu’une pâte.",
      ar: "العلبة المفتوحة مع الملعقة الخشبية تُظهر مسحوق غسل وليس عجينة.",
    },
    usage: {
      fr: "Lavage capillaire traditionnel. Suivez les indications de l’étiquette.",
      ar: "غسيل تقليدي للشعر. اتبعوا تعليمات الملصق.",
    },
    story: {
      heading: {
        fr: "Le pot et la cuillère",
        ar: "العلبة والملعقة",
      },
      body: {
        fr: "La photographie ouverte montre la poudre de sidr prête à être prélevée, distincte des soins en pâte.",
        ar: "الصورة المفتوحة تُظهر مسحوق السدر جاهزاً للأخذ، مختلفاً عن عناية العجائن.",
      },
      mediaRole: "contents",
    },
    complements: ["mchat", "hair-serum"],
  },
  "white-sqala": {
    about: {
      fr: "Sqala blanche — poudre ivoire pour le geste hammam, présentée en pot scellé puis ouvert.",
      ar: "السقلة البيضاء — مسحوق عاجي لطقس الحمام، في علبة مغلقة ثم مفتوحة.",
    },
    texture: {
      fr: "Le pot ouvert montre une texture poudreuse ivoire, distincte de la Tabrima dorée.",
      ar: "العلبة المفتوحة تُظهر قواماً مسحوقياً عاجياً، مختلفاً عن التبريمة الذهبية.",
    },
    usage: {
      fr: "Préparation du rituel hammam. Les indications précises figurent sur l’étiquette.",
      ar: "تحضير لطقس الحمام. التفاصيل الدقيقة على ملصق المنتج.",
    },
    story: {
      heading: {
        fr: "La poudre ivoire",
        ar: "المسحوق العاجي",
      },
      body: {
        fr: "La sqala se reconnaît, une fois ouverte, à sa teinte claire et à son grain de poudre.",
        ar: "تُعرف السقلة عند الفتح بلونها الفاتح وحبيبات مسحوقها.",
      },
      mediaRole: "contents",
    },
    complements: ["saharan-tabrima", "aker-fassi-scrub"],
  },
};

export function getProductDetailCopy(product: ProductFixture): ProductDetailCopy {
  return (
    productDetailCopy[product.id] ?? {
      complements: [],
    }
  );
}
