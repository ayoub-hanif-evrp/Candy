import { PrismaClient, type CatalogKind } from "@prisma/client";
import {
  accessories,
  collections,
  packs,
  products,
  type CatalogueMedia,
} from "../src/fixtures/catalogue";
import { productDetailCopy } from "../src/fixtures/product-detail";
import { siteMediaLibrary } from "../src/fixtures/site-media";

const prisma = new PrismaClient();
const dryRun = process.argv.includes("--dry-run");

const report = {
  created: [] as string[],
  skipped: [] as string[],
  missingFiles: [] as string[],
  conflicts: [] as string[],
};

function skuFor(id: string) {
  return id.toUpperCase();
}

async function ensureAsset(media: CatalogueMedia) {
  const existing = await prisma.mediaAsset.findUnique({
    where: { originalKey: media.src },
  });
  if (existing) return existing;
  report.created.push(`media:${media.src}`);
  if (dryRun) {
    return {
      id: `dry-${media.src}`,
      storage: "bundled",
      originalKey: media.src,
      publicPath: media.src,
      thumbPath: media.thumbSrc,
      width: media.width,
      height: media.height,
      format: "webp",
      byteSize: 0,
      variantsJson: "[]",
      createdAt: new Date(),
    };
  }
  return prisma.mediaAsset.create({
    data: {
      storage: "bundled",
      originalKey: media.src,
      publicPath: media.src,
      thumbPath: media.thumbSrc,
      width: media.width,
      height: media.height,
      format: "webp",
      byteSize: 0,
      variantsJson: JSON.stringify([
        { path: media.thumbSrc, role: "thumb" },
        { path: media.src, role: "display" },
      ]),
    },
  });
}

async function ensureStock(id: string) {
  const existing = await prisma.stockUnit.findUnique({ where: { id } });
  if (existing) {
    report.skipped.push(`stock:${id}`);
    return;
  }
  report.created.push(`stock:${id}`);
  if (!dryRun) {
    await prisma.stockUnit.create({
      data: { id, onHand: 0, reserved: 0, lowStock: 3 },
    });
  }
}

async function ensureCommercial(id: string, kind: "product" | "pack") {
  const existing = await prisma.catalogueCommercial.findUnique({ where: { id } });
  if (existing) {
    report.skipped.push(`commercial:${id}`);
    return;
  }
  report.created.push(`commercial:${id}`);
  if (!dryRun) {
    await prisma.catalogueCommercial.create({
      data: {
        id,
        kind,
        priceMinor: null,
        published: true,
        orderable: false,
      },
    });
  }
}

async function importItem(params: {
  id: string;
  kind: CatalogKind;
  slug: string;
  featured?: boolean;
  sortOrder: number;
  accent?: string;
  translations: {
    locale: "fr" | "ar";
    name: string;
    publicName?: string;
    shortDescription: string;
    details?: string;
    texture?: string;
    usage?: string;
    storyHeading?: string;
    storyBody?: string;
  }[];
  media: CatalogueMedia[];
  components?: { stockUnitId: string; quantity: number; isGift: boolean }[];
}) {
  const existing = await prisma.catalogItem.findUnique({ where: { id: params.id } });
  if (existing) {
    report.skipped.push(`item:${params.id}`);
    return;
  }

  const slugOwner = await prisma.catalogItem.findUnique({
    where: { kind_slug: { kind: params.kind, slug: params.slug } },
  });
  if (slugOwner) {
    report.conflicts.push(`slug:${params.kind}:${params.slug}`);
    return;
  }

  report.created.push(`item:${params.id}`);
  if (dryRun) return;

  const published = await prisma.catalogRevision.create({
    data: {
      itemId: (
        await prisma.catalogItem.create({
          data: {
            id: params.id,
            kind: params.kind,
            sku: skuFor(params.id),
            slug: params.slug,
            lifecycle: "published",
            sortOrder: params.sortOrder,
            featured: params.featured ?? false,
          },
        })
      ).id,
      revisionNumber: 1,
      status: "published",
      slug: params.slug,
      accent: params.accent,
      publishedAt: new Date(),
    },
  });

  const draft = await prisma.catalogRevision.create({
    data: {
      itemId: params.id,
      revisionNumber: 2,
      status: "draft",
      slug: params.slug,
      accent: params.accent,
    },
  });

  for (const revision of [published, draft]) {
    for (const translation of params.translations) {
      await prisma.catalogTranslation.create({
        data: {
          revisionId: revision.id,
          locale: translation.locale,
          name: translation.name,
          publicName: translation.publicName,
          shortDescription: translation.shortDescription,
          details: translation.details ?? "",
          texture: translation.texture ?? "",
          usage: translation.usage ?? "",
          storyHeading: translation.storyHeading ?? "",
          storyBody: translation.storyBody ?? "",
          seoTitle: translation.publicName ?? translation.name,
          seoDescription: translation.shortDescription,
        },
      });
    }

    for (const [index, media] of params.media.entries()) {
      const asset = await ensureAsset(media);
      await prisma.catalogMediaLink.create({
        data: {
          revisionId: revision.id,
          assetId: asset.id,
          role: media.role,
          position: index,
          isCover: index === 0,
          isHover: index === 1,
          altFr: media.alt.fr,
          altAr: media.alt.ar,
        },
      });
    }

    for (const [index, component] of (params.components ?? []).entries()) {
      await prisma.packComponent.create({
        data: {
          revisionId: revision.id,
          stockUnitId: component.stockUnitId,
          quantity: component.quantity,
          position: index,
          isGift: component.isGift,
        },
      });
    }
  }

  await prisma.catalogItem.update({
    where: { id: params.id },
    data: {
      publishedRevisionId: published.id,
      draftRevisionId: draft.id,
    },
  });
}

async function main() {
  const categories = [
    {
      id: "cat-body",
      slug: "body",
      sortOrder: 1,
      fr: "Corps",
      ar: "الجسم",
      descriptionFr: "Préparations pour le rituel corps et hammam.",
      descriptionAr: "تحضيرات لطقس الجسم والحمام.",
    },
    {
      id: "cat-hair",
      slug: "hair",
      sortOrder: 2,
      fr: "Cheveux",
      ar: "الشعر",
      descriptionFr: "Préparations pour le rituel cheveux.",
      descriptionAr: "تحضيرات لطقس الشعر.",
    },
  ];

  for (const category of categories) {
    const existing = await prisma.category.findUnique({ where: { id: category.id } });
    if (existing) {
      report.skipped.push(`category:${category.id}`);
      continue;
    }
    report.created.push(`category:${category.id}`);
    if (!dryRun) {
      await prisma.category.create({
        data: {
          id: category.id,
          slug: category.slug,
          lifecycle: "published",
          sortOrder: category.sortOrder,
          navVisible: true,
          translations: {
            create: [
              { locale: "fr", name: category.fr, description: category.descriptionFr },
              { locale: "ar", name: category.ar, description: category.descriptionAr },
            ],
          },
        },
      });
    }
  }

  for (const [index, accessory] of accessories.entries()) {
    await ensureStock(accessory.id);
    await importItem({
      id: accessory.id,
      kind: "accessory",
      slug: accessory.id,
      sortOrder: index,
      translations: [
        {
          locale: "fr",
          name: accessory.title.fr,
          shortDescription: accessory.shortDescription.fr,
        },
        {
          locale: "ar",
          name: accessory.title.ar,
          shortDescription: accessory.shortDescription.ar,
        },
      ],
      media: [],
    });
  }

  for (const [index, product] of products.entries()) {
    await ensureStock(product.id);
    await ensureCommercial(product.id, "product");
    const detail = productDetailCopy[product.id];
    await importItem({
      id: product.id,
      kind: "product",
      slug: product.slug,
      featured: ["aker-fassi-scrub", "saharan-tabrima", "mchat", "hair-serum"].includes(
        product.id,
      ),
      sortOrder: index,
      translations: (["fr", "ar"] as const).map((locale) => ({
        locale,
        name: product.title[locale],
        shortDescription: product.shortDescription[locale],
        details: detail?.about?.[locale] ?? "",
        texture: detail?.texture?.[locale] ?? "",
        usage: detail?.usage?.[locale] ?? "",
        storyHeading: detail?.story?.heading[locale] ?? "",
        storyBody: detail?.story?.body[locale] ?? "",
      })),
      media: product.media,
    });

  }

  if (!dryRun) {
    for (const [index, product] of products.entries()) {
      const categoryId = product.category === "hair" ? "cat-hair" : "cat-body";
      await prisma.itemCategory.upsert({
        where: { itemId_categoryId: { itemId: product.id, categoryId } },
        create: { itemId: product.id, categoryId, isPrimary: true, sortOrder: index },
        update: {},
      });
      const detail = productDetailCopy[product.id];
      for (const [complementIndex, complementId] of (detail?.complements ?? []).entries()) {
        const target = await prisma.catalogItem.findUnique({ where: { id: complementId } });
        if (!target) {
          report.conflicts.push(`complement:${product.id}->${complementId}`);
          continue;
        }
        await prisma.itemComplement.upsert({
          where: {
            itemId_complementId: { itemId: product.id, complementId },
          },
          create: {
            itemId: product.id,
            complementId,
            sortOrder: complementIndex,
          },
          update: {},
        });
      }
    }
  }

  for (const [index, pack] of packs.entries()) {
    await ensureCommercial(pack.id, "pack");
    await importItem({
      id: pack.id,
      kind: "pack",
      slug: pack.slug,
      featured: true,
      sortOrder: index,
      accent: pack.accent,
      translations: (["fr", "ar"] as const).map((locale) => ({
        locale,
        name: pack.title[locale],
        publicName: pack.publicTitle[locale],
        shortDescription: pack.shortDescription[locale],
        details: pack.shortDescription[locale],
      })),
      media: pack.media,
      components: [
        ...pack.componentIds.map((id) => ({
          stockUnitId: id,
          quantity: 1,
          isGift: false,
        })),
        ...(pack.giftIds ?? []).map((id) => ({
          stockUnitId: id,
          quantity: 1,
          isGift: true,
        })),
      ],
    });
  }

  for (const [index, collection] of collections.entries()) {
    const existing = await prisma.collection.findUnique({ where: { id: collection.id } });
    if (existing) {
      report.skipped.push(`collection:${collection.id}`);
      continue;
    }
    report.created.push(`collection:${collection.id}`);
    if (dryRun) continue;
    const pack = packs.find((item) => item.id === collection.packId);
    await prisma.collection.create({
      data: {
        id: collection.id,
        slug: collection.slug,
        lifecycle: "published",
        sortOrder: index,
        navVisible: true,
        featuredPackId: collection.packId,
        accent: collection.accent,
        translations: {
          create: [
            {
              locale: "fr",
              name: collection.title.fr,
              description: collection.shortDescription.fr,
            },
            {
              locale: "ar",
              name: collection.title.ar,
              description: collection.shortDescription.ar,
            },
          ],
        },
        entries: {
          create: (pack?.componentIds ?? []).map((itemId, entryIndex) => ({
            itemId,
            sortOrder: entryIndex,
          })),
        },
      },
    });
  }

  const homepage = await prisma.homepageConfig.findUnique({ where: { id: 1 } });
  if (!homepage) {
    report.created.push("homepage:1");
    if (!dryRun) {
      await ensureAsset(siteMediaLibrary.hero);
      await prisma.homepageConfig.create({
        data: {
          id: 1,
          heroPublicPath: siteMediaLibrary.hero.src,
          ctaHref: "/boutique",
          featuredProductIdsJson: JSON.stringify([
            "aker-fassi-scrub",
            "saharan-tabrima",
            "mchat",
            "hair-serum",
          ]),
          featuredPackIdsJson: JSON.stringify(packs.map((pack) => pack.id)),
          featuredCategoryIdsJson: JSON.stringify(["cat-body", "cat-hair"]),
        },
      });
    }
  } else {
    report.skipped.push("homepage:1");
  }

  const counts = dryRun
    ? null
    : {
        items: await prisma.catalogItem.count(),
        products: await prisma.catalogItem.count({ where: { kind: "product" } }),
        packs: await prisma.catalogItem.count({ where: { kind: "pack" } }),
        accessories: await prisma.catalogItem.count({ where: { kind: "accessory" } }),
        media: await prisma.mediaAsset.count(),
        stock: await prisma.stockUnit.count(),
        commercial: await prisma.catalogueCommercial.count(),
      };

  console.log(
    JSON.stringify(
      {
        dryRun,
        created: report.created.length,
        skipped: report.skipped.length,
        conflicts: report.conflicts,
        missingFiles: report.missingFiles,
        counts,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
