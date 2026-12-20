import { cache } from "react";
import { prisma } from "@/lib/db";
import type {
  AccessoryFixture,
  CatalogueMedia,
  CollectionFixture,
  LocalizedString,
  MediaRole,
  PackFixture,
  ProductFixture,
} from "@/fixtures/catalogue";

export type CatalogSnapshot = {
  products: ProductFixture[];
  packs: PackFixture[];
  accessories: AccessoryFixture[];
  collections: CollectionFixture[];
  categories: {
    id: string;
    slug: string;
    name: LocalizedString;
    description: LocalizedString;
    navVisible: boolean;
  }[];
  homepage: {
    heroPublicPath: string | null;
    heading: LocalizedString;
    ctaHref: string;
    featuredProductIds: string[];
    featuredPackIds: string[];
    featuredCategoryIds: string[];
    sectionOrder: string[];
  };
  complements: Record<string, string[]>;
  details: Record<
    string,
    {
      about?: LocalizedString;
      texture?: LocalizedString;
      usage?: LocalizedString;
      story?: { heading: LocalizedString; body: LocalizedString };
    }
  >;
};

function localized(
  rows: { locale: string; name?: string; description?: string }[],
  key: "name" | "description",
): LocalizedString {
  return {
    fr: rows.find((row) => row.locale === "fr")?.[key] ?? "",
    ar: rows.find((row) => row.locale === "ar")?.[key] ?? "",
  };
}

function parseIds(raw: string): string[] {
  try {
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function mediaFromLinks(
  links: {
    role: string;
    position: number;
    altFr: string;
    altAr: string;
    focalX?: number;
    focalY?: number;
    asset: {
      publicPath: string;
      thumbPath: string;
      width: number;
      height: number;
    };
  }[],
): CatalogueMedia[] {
  return links
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((link) => ({
      role: link.role as MediaRole,
      src: link.asset.publicPath,
      thumbSrc: link.asset.thumbPath,
      width: link.asset.width,
      height: link.asset.height,
      alt: { fr: link.altFr, ar: link.altAr },
      sourcePath: link.asset.publicPath,
      focalX: link.focalX,
      focalY: link.focalY,
    }));
}

export const loadPublishedCatalog = cache(async function loadPublishedCatalog(): Promise<CatalogSnapshot> {
  const [items, categories, collections, homepage] = await Promise.all([
    prisma.catalogItem.findMany({
      where: { lifecycle: "published" },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        categories: { include: { category: true }, orderBy: { sortOrder: "asc" } },
        complementsFrom: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.category.findMany({
      where: { lifecycle: "published" },
      orderBy: { sortOrder: "asc" },
      include: { translations: true },
    }),
    prisma.collection.findMany({
      where: { lifecycle: "published" },
      orderBy: { sortOrder: "asc" },
      include: {
        translations: true,
        entries: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.homepageConfig.findUnique({ where: { id: 1 } }),
  ]);

  const revisionIds = items
    .map((item) => item.publishedRevisionId)
    .filter((id): id is string => Boolean(id));

  const revisions = revisionIds.length
    ? await prisma.catalogRevision.findMany({
        where: { id: { in: revisionIds } },
        include: {
          translations: true,
          media: {
            orderBy: { position: "asc" },
            include: { asset: true },
          },
          components: { orderBy: { position: "asc" } },
        },
      })
    : [];

  const revisionById = new Map(revisions.map((revision) => [revision.id, revision]));

  const products: ProductFixture[] = [];
  const packs: PackFixture[] = [];
  const accessories: AccessoryFixture[] = [];
  const complements: Record<string, string[]> = {};
  const details: CatalogSnapshot["details"] = {};

  for (const item of items) {
    const revision = item.publishedRevisionId
      ? revisionById.get(item.publishedRevisionId)
      : undefined;
    if (!revision) continue;
    const fr = revision.translations.find((row) => row.locale === "fr");
    const ar = revision.translations.find((row) => row.locale === "ar");
    if (!fr || !ar) continue;

    const media = mediaFromLinks(revision.media);
    const primaryCategory =
      item.categories.find((row) => row.isPrimary)?.category.slug ??
      item.categories[0]?.category.slug ??
      "body";

    if (item.kind === "product") {
      products.push({
        id: item.id,
        slug: revision.slug || item.slug,
        kind: "product",
        title: { fr: fr.name, ar: ar.name },
        shortDescription: {
          fr: fr.shortDescription,
          ar: ar.shortDescription,
        },
        category: primaryCategory,
        categorySlugs: item.categories.map((row) => row.category.slug),
        sourceFolder: item.sku,
        availability: "preview",
        media,
        seoTitle: { fr: fr.seoTitle, ar: ar.seoTitle },
        seoDescription: { fr: fr.seoDescription, ar: ar.seoDescription },
      });
      complements[item.id] = item.complementsFrom.map((row) => row.complementId);
      details[item.id] = {
        about:
          fr.details || ar.details
            ? { fr: fr.details, ar: ar.details }
            : undefined,
        texture:
          fr.texture || ar.texture
            ? { fr: fr.texture, ar: ar.texture }
            : undefined,
        usage:
          fr.usage || ar.usage ? { fr: fr.usage, ar: ar.usage } : undefined,
        story:
          fr.storyHeading || ar.storyHeading
            ? {
                heading: { fr: fr.storyHeading, ar: ar.storyHeading },
                body: { fr: fr.storyBody, ar: ar.storyBody },
              }
            : undefined,
      };
    } else if (item.kind === "pack") {
      packs.push({
        id: item.id,
        slug: revision.slug || item.slug,
        kind: "pack",
        title: { fr: fr.name, ar: ar.name },
        publicTitle: {
          fr: fr.publicName || fr.name,
          ar: ar.publicName || ar.name,
        },
        shortDescription: {
          fr: fr.shortDescription,
          ar: ar.shortDescription,
        },
        sourceFolder: item.sku,
        componentIds: revision.components
          .filter((component) => !component.isGift)
          .map((component) => component.stockUnitId),
        componentQuantities: Object.fromEntries(
          revision.components
            .filter((component) => !component.isGift)
            .map((component) => [component.stockUnitId, component.quantity]),
        ),
        giftIds: revision.components
          .filter((component) => component.isGift)
          .map((component) => component.stockUnitId),
        giftQuantities: Object.fromEntries(
          revision.components
            .filter((component) => component.isGift)
            .map((component) => [component.stockUnitId, component.quantity]),
        ),
        availability: "preview",
        accent: (revision.accent as PackFixture["accent"]) || "berry",
        media,
        seoTitle: { fr: fr.seoTitle, ar: ar.seoTitle },
        seoDescription: { fr: fr.seoDescription, ar: ar.seoDescription },
      });
    } else {
      accessories.push({
        id: item.id,
        kind: "accessory",
        title: { fr: fr.name, ar: ar.name },
        shortDescription: {
          fr: fr.shortDescription,
          ar: ar.shortDescription,
        },
        saleable: false,
      });
    }
  }

  return {
    products,
    packs,
    accessories,
    collections: collections.map((collection) => ({
      id: collection.id,
      slug: collection.slug,
      title: localized(collection.translations, "name"),
      shortDescription: localized(collection.translations, "description"),
      accent: (collection.accent as CollectionFixture["accent"]) || "berry",
      packId: collection.featuredPackId ?? "",
      href: `/collections/${collection.slug}`,
      itemIds: collection.entries.map((entry) => entry.itemId),
      navVisible: collection.navVisible,
    })),
    categories: categories.map((category) => ({
      id: category.id,
      slug: category.slug,
      name: localized(category.translations, "name"),
      description: localized(category.translations, "description"),
      navVisible: category.navVisible,
    })),
    homepage: {
      heroPublicPath: homepage?.heroPublicPath ?? null,
      heading: {
        fr: homepage?.headingFr ?? "",
        ar: homepage?.headingAr ?? "",
      },
      ctaHref: homepage?.ctaHref ?? "/boutique",
      featuredProductIds: parseIds(homepage?.featuredProductIdsJson ?? "[]"),
      featuredPackIds: parseIds(homepage?.featuredPackIdsJson ?? "[]"),
      featuredCategoryIds: parseIds(homepage?.featuredCategoryIdsJson ?? "[]"),
      sectionOrder: parseIds(homepage?.sectionOrderJson ?? "[]"),
    },
    complements,
    details,
  };
});

export async function resolveCatalogSlug(kind: "product" | "pack", slug: string) {
  const direct = await prisma.catalogItem.findFirst({
    where: { kind, slug, lifecycle: "published" },
  });
  if (direct) return direct.slug;
  const alias = await prisma.slugAlias.findUnique({
    where: { kind_slug: { kind, slug } },
    include: { item: true },
  });
  if (alias?.item.lifecycle === "published") return alias.item.slug;
  return null;
}
