import { prisma } from "@/lib/db";
import { slugify } from "@/lib/catalog/slug";
import { writeAudit } from "@/lib/admin/audit";
import type { CatalogKind } from "@prisma/client";

export async function createCatalogItem(params: {
  kind: CatalogKind;
  nameFr: string;
  actorId?: string;
}) {
  const id = `${params.kind}-${Date.now().toString(36)}`;
  const slug = slugify(params.nameFr) || id;
  const item = await prisma.catalogItem.create({
    data: {
      id,
      kind: params.kind,
      sku: id.toUpperCase(),
      slug,
      lifecycle: "draft",
    },
  });
  const draft = await prisma.catalogRevision.create({
    data: {
      itemId: item.id,
      revisionNumber: 1,
      status: "draft",
      slug,
      translations: {
        create: [
          { locale: "fr", name: params.nameFr },
          { locale: "ar", name: params.nameFr },
        ],
      },
    },
  });
  await prisma.catalogItem.update({
    where: { id: item.id },
    data: { draftRevisionId: draft.id },
  });
  if (params.kind !== "pack") {
    await prisma.stockUnit.upsert({
      where: { id: item.id },
      create: { id: item.id, onHand: 0, reserved: 0, lowStock: 3 },
      update: {},
    });
  }
  if (params.kind === "product" || params.kind === "pack") {
    await prisma.catalogueCommercial.create({
      data: {
        id: item.id,
        kind: params.kind,
        priceMinor: null,
        published: false,
        orderable: false,
      },
    });
  }
  await writeAudit({
    actorId: params.actorId,
    action: "catalog.create",
    entityType: "CatalogItem",
    entityId: item.id,
    summary: `Brouillon créé : ${params.nameFr}`,
  });
  return item;
}

export async function saveDraft(params: {
  itemId: string;
  expectedVersion: number;
  actorId?: string;
  slug: string;
  sku: string;
  nameFr: string;
  nameAr: string;
  shortFr: string;
  shortAr: string;
  detailsFr: string;
  detailsAr: string;
  textureFr?: string;
  textureAr?: string;
  compositionFr?: string;
  compositionAr?: string;
  usageFr?: string;
  usageAr?: string;
  seoTitleFr?: string;
  seoTitleAr?: string;
  seoDescriptionFr?: string;
  seoDescriptionAr?: string;
  storyHeadingFr?: string;
  storyHeadingAr?: string;
  storyBodyFr?: string;
  storyBodyAr?: string;
  featured?: boolean;
  categoryIds: string[];
  primaryCategoryId?: string;
  complementIds?: string[];
  priceMinor: number | null;
  orderable: boolean;
}) {
  const item = await prisma.catalogItem.findUnique({ where: { id: params.itemId } });
  if (!item) throw new Error("NOT_FOUND");
  if (item.version !== params.expectedVersion) throw new Error("CONFLICT");
  if (!params.slug.trim()) throw new Error("SLUG_TAKEN");

  const slugOwnerEarly = await prisma.catalogItem.findFirst({
    where: {
      kind: item.kind,
      slug: params.slug,
      id: { not: item.id },
    },
  });
  if (slugOwnerEarly) throw new Error("SLUG_TAKEN");

  let draftId = item.draftRevisionId;
  if (!draftId) {
    const draft = await prisma.catalogRevision.create({
      data: {
        itemId: item.id,
        revisionNumber: item.version + 1,
        status: "draft",
        slug: params.slug,
      },
    });
    draftId = draft.id;
  }

  await prisma.catalogRevision.update({
    where: { id: draftId },
    data: { slug: params.slug },
  });

  for (const locale of ["fr", "ar"] as const) {
    await prisma.catalogTranslation.upsert({
      where: { revisionId_locale: { revisionId: draftId, locale } },
      create: {
        revisionId: draftId,
        locale,
        name: locale === "fr" ? params.nameFr : params.nameAr,
        shortDescription: locale === "fr" ? params.shortFr : params.shortAr,
        details: locale === "fr" ? params.detailsFr : params.detailsAr,
        texture: locale === "fr" ? params.textureFr ?? "" : params.textureAr ?? "",
        composition:
          locale === "fr" ? params.compositionFr ?? "" : params.compositionAr ?? "",
        usage: locale === "fr" ? params.usageFr ?? "" : params.usageAr ?? "",
        seoTitle: locale === "fr" ? params.seoTitleFr ?? "" : params.seoTitleAr ?? "",
        seoDescription:
          locale === "fr" ? params.seoDescriptionFr ?? "" : params.seoDescriptionAr ?? "",
        storyHeading: locale === "fr" ? params.storyHeadingFr ?? "" : params.storyHeadingAr ?? "",
        storyBody: locale === "fr" ? params.storyBodyFr ?? "" : params.storyBodyAr ?? "",
      },
      update: {
        name: locale === "fr" ? params.nameFr : params.nameAr,
        shortDescription: locale === "fr" ? params.shortFr : params.shortAr,
        details: locale === "fr" ? params.detailsFr : params.detailsAr,
        texture: locale === "fr" ? params.textureFr ?? "" : params.textureAr ?? "",
        composition:
          locale === "fr" ? params.compositionFr ?? "" : params.compositionAr ?? "",
        usage: locale === "fr" ? params.usageFr ?? "" : params.usageAr ?? "",
        seoTitle: locale === "fr" ? params.seoTitleFr ?? "" : params.seoTitleAr ?? "",
        seoDescription:
          locale === "fr" ? params.seoDescriptionFr ?? "" : params.seoDescriptionAr ?? "",
        storyHeading: locale === "fr" ? params.storyHeadingFr ?? "" : params.storyHeadingAr ?? "",
        storyBody: locale === "fr" ? params.storyBodyFr ?? "" : params.storyBodyAr ?? "",
      },
    });
  }

  await prisma.itemCategory.deleteMany({ where: { itemId: item.id } });
  for (const [index, categoryId] of params.categoryIds.entries()) {
    await prisma.itemCategory.create({
      data: {
        itemId: item.id,
        categoryId,
        isPrimary: categoryId === (params.primaryCategoryId ?? params.categoryIds[0]),
        sortOrder: index,
      },
    });
  }

  if (params.complementIds) {
    await prisma.itemComplement.deleteMany({ where: { itemId: item.id } });
    for (const [index, complementId] of params.complementIds.entries()) {
      if (complementId === item.id) continue;
      await prisma.itemComplement.create({
        data: { itemId: item.id, complementId, sortOrder: index },
      });
    }
  }

  if (item.kind === "product" || item.kind === "pack") {
    const nextOrderable = params.orderable && params.priceMinor != null;
    if (item.lifecycle === "published") {
      await prisma.catalogItem.update({
        where: { id: item.id },
        data: {
          draftPriceMinor: params.priceMinor,
          draftOrderable: nextOrderable,
        },
      });
    } else {
      await prisma.catalogueCommercial.update({
        where: { id: item.id },
        data: {
          priceMinor: params.priceMinor,
          orderable: nextOrderable,
        },
      });
      await prisma.catalogItem.update({
        where: { id: item.id },
        data: {
          draftPriceMinor: params.priceMinor,
          draftOrderable: nextOrderable,
        },
      });
    }
  }

  const slugOwner = await prisma.catalogItem.findFirst({
    where: {
      kind: item.kind,
      slug: params.slug,
      id: { not: item.id },
    },
  });
  if (slugOwner) throw new Error("SLUG_TAKEN");

  await prisma.catalogItem.update({
    where: { id: item.id },
    data: {
      sku: params.sku || item.sku,
      slug: item.lifecycle === "published" ? item.slug : params.slug,
      draftRevisionId: draftId,
      featured: params.featured ?? item.featured,
      version: { increment: 1 },
    },
  });

  await writeAudit({
    actorId: params.actorId,
    action: "catalog.draft",
    entityType: "CatalogItem",
    entityId: item.id,
    summary: "Brouillon enregistré",
  });
}

export function publicationErrors(params: {
  nameFr: string;
  nameAr: string;
  slug: string;
  categoryCount: number;
  coverCount: number;
}) {
  const errors: string[] = [];
  if (!params.nameFr.trim()) errors.push("nameFr");
  if (!params.nameAr.trim()) errors.push("nameAr");
  if (!params.slug.trim()) errors.push("slug");
  if (params.categoryCount < 1) errors.push("category");
  if (params.coverCount < 1) errors.push("cover");
  return errors;
}

export async function publishItem(params: {
  itemId: string;
  expectedVersion: number;
  actorId?: string;
}) {
  const item = await prisma.catalogItem.findUnique({
    where: { id: params.itemId },
    include: { categories: true },
  });
  if (!item?.draftRevisionId) throw new Error("NOT_FOUND");
  if (item.version !== params.expectedVersion) throw new Error("CONFLICT");

  const draft = await prisma.catalogRevision.findUnique({
    where: { id: item.draftRevisionId },
    include: { translations: true, media: true, components: true },
  });
  if (!draft) throw new Error("NOT_FOUND");
  const fr = draft.translations.find((row) => row.locale === "fr");
  const ar = draft.translations.find((row) => row.locale === "ar");
  const errors = publicationErrors({
    nameFr: fr?.name ?? "",
    nameAr: ar?.name ?? "",
    slug: draft.slug,
    categoryCount: item.kind === "product" ? item.categories.length : 1,
    coverCount: draft.media.filter((media) => media.isCover).length || draft.media.length,
  });
  if (item.kind === "pack" && draft.components.filter((row) => !row.isGift).length === 0) {
    errors.push("recipe");
  }
  if (errors.length) throw new Error(`PUBLISH:${errors.join(",")}`);

  if (item.slug !== draft.slug) {
    await prisma.slugAlias.upsert({
      where: { kind_slug: { kind: item.kind, slug: item.slug } },
      create: { kind: item.kind, slug: item.slug, itemId: item.id },
      update: { itemId: item.id },
    });
  }

  await prisma.catalogRevision.update({
    where: { id: draft.id },
    data: { status: "published", publishedAt: new Date() },
  });
  if (item.publishedRevisionId && item.publishedRevisionId !== draft.id) {
    await prisma.catalogRevision.update({
      where: { id: item.publishedRevisionId },
      data: { status: "superseded" },
    });
  }

  const nextDraft = await prisma.catalogRevision.create({
    data: {
      itemId: item.id,
      revisionNumber: draft.revisionNumber + 1,
      status: "draft",
      slug: draft.slug,
      accent: draft.accent,
    },
  });
  for (const translation of draft.translations) {
    await prisma.catalogTranslation.create({
      data: {
        revisionId: nextDraft.id,
        locale: translation.locale,
        name: translation.name,
        publicName: translation.publicName,
        shortDescription: translation.shortDescription,
        details: translation.details,
        texture: translation.texture,
        composition: translation.composition,
        usage: translation.usage,
        storyHeading: translation.storyHeading,
        storyBody: translation.storyBody,
        seoTitle: translation.seoTitle,
        seoDescription: translation.seoDescription,
      },
    });
  }
  for (const media of draft.media) {
    await prisma.catalogMediaLink.create({
      data: {
        revisionId: nextDraft.id,
        assetId: media.assetId,
        role: media.role,
        position: media.position,
        isCover: media.isCover,
        isHover: media.isHover,
        focalX: media.focalX,
        focalY: media.focalY,
        altFr: media.altFr,
        altAr: media.altAr,
      },
    });
  }
  for (const component of draft.components) {
    await prisma.packComponent.create({
      data: {
        revisionId: nextDraft.id,
        stockUnitId: component.stockUnitId,
        quantity: component.quantity,
        position: component.position,
        isGift: component.isGift,
      },
    });
  }

  await prisma.catalogItem.update({
    where: { id: item.id },
    data: {
      lifecycle: "published",
      slug: draft.slug,
      publishedRevisionId: draft.id,
      draftRevisionId: nextDraft.id,
      version: { increment: 1 },
    },
  });
  if (item.kind === "product" || item.kind === "pack") {
    const latest = await prisma.catalogItem.findUnique({ where: { id: item.id } });
    await prisma.catalogueCommercial.update({
      where: { id: item.id },
      data: {
        published: true,
        ...(latest?.draftPriceMinor != null
          ? {
              priceMinor: latest.draftPriceMinor,
              orderable: Boolean(latest.draftOrderable) && latest.draftPriceMinor != null,
            }
          : latest?.draftOrderable != null
            ? { orderable: latest.draftOrderable }
            : {}),
      },
    });
    await prisma.catalogItem.update({
      where: { id: item.id },
      data: { draftPriceMinor: null, draftOrderable: null },
    });
  }
  await writeAudit({
    actorId: params.actorId,
    action: "catalog.publish",
    entityType: "CatalogItem",
    entityId: item.id,
    summary: "Article publié",
  });
}

export async function archiveItem(itemId: string, actorId?: string) {
  await unpublishItem(itemId, actorId);
  await prisma.catalogItem.update({
    where: { id: itemId },
    data: { lifecycle: "archived" },
  });
  await writeAudit({
    actorId,
    action: "catalog.archive",
    entityType: "CatalogItem",
    entityId: itemId,
    summary: "Article archivé",
  });
}

export async function restoreItem(itemId: string, actorId?: string) {
  await prisma.catalogItem.update({
    where: { id: itemId },
    data: { lifecycle: "draft", version: { increment: 1 } },
  });
  await writeAudit({
    actorId,
    action: "catalog.restore",
    entityType: "CatalogItem",
    entityId: itemId,
    summary: "Article restauré en brouillon",
  });
}

export async function duplicateItem(itemId: string, actorId?: string) {
  const source = await prisma.catalogItem.findUnique({
    where: { id: itemId },
    include: { categories: true },
  });
  if (!source) throw new Error("NOT_FOUND");
  const revisionId = source.draftRevisionId ?? source.publishedRevisionId;
  const revision = revisionId
    ? await prisma.catalogRevision.findUnique({
        where: { id: revisionId },
        include: { translations: true, media: true, components: true },
      })
    : null;
  const frName =
    revision?.translations.find((row) => row.locale === "fr")?.name ?? source.id;
  const created = await createCatalogItem({
    kind: source.kind,
    nameFr: `${frName} copie`,
    actorId,
  });
  if (revision && created) {
    const draftId = (
      await prisma.catalogItem.findUnique({ where: { id: created.id } })
    )?.draftRevisionId;
    if (draftId) {
      for (const translation of revision.translations) {
        await prisma.catalogTranslation.upsert({
          where: { revisionId_locale: { revisionId: draftId, locale: translation.locale } },
          create: {
            revisionId: draftId,
            locale: translation.locale,
            name: translation.name,
            publicName: translation.publicName,
            shortDescription: translation.shortDescription,
            details: translation.details,
            texture: translation.texture,
            composition: translation.composition,
            usage: translation.usage,
          },
          update: {
            name: translation.name,
            shortDescription: translation.shortDescription,
            details: translation.details,
          },
        });
      }
      for (const media of revision.media) {
        await prisma.catalogMediaLink.create({
          data: {
            revisionId: draftId,
            assetId: media.assetId,
            role: media.role,
            position: media.position,
            isCover: media.isCover,
            isHover: media.isHover,
            focalX: media.focalX,
            focalY: media.focalY,
            altFr: media.altFr,
            altAr: media.altAr,
          },
        });
      }
      for (const component of revision.components) {
        await prisma.packComponent.create({
          data: {
            revisionId: draftId,
            stockUnitId: component.stockUnitId,
            quantity: component.quantity,
            position: component.position,
            isGift: component.isGift,
          },
        });
      }
    }
  }
  for (const category of source.categories) {
    await prisma.itemCategory.create({
      data: {
        itemId: created.id,
        categoryId: category.categoryId,
        isPrimary: category.isPrimary,
        sortOrder: category.sortOrder,
      },
    });
  }
  return created;
}

export async function unpublishItem(itemId: string, actorId?: string) {
  await prisma.catalogItem.update({
    where: { id: itemId },
    data: { lifecycle: "draft", version: { increment: 1 } },
  });
  await prisma.catalogueCommercial.updateMany({
    where: { id: itemId },
    data: { published: false, orderable: false },
  });
  await writeAudit({
    actorId,
    action: "catalog.unpublish",
    entityType: "CatalogItem",
    entityId: itemId,
    summary: "Article retiré de la boutique",
  });
}
