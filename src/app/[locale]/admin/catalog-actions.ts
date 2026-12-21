"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/admin/permissions";
import {
  createCatalogItem,
  publishItem,
  saveDraft,
  unpublishItem,
} from "@/lib/catalog/admin";
import { parseDhToMinor } from "@/lib/money-parse";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/catalog/slug";

function refresh(locale: string, id?: string) {
  revalidatePath("/fr/admin");
  revalidatePath("/ar/admin");
  revalidatePath("/fr", "layout");
  revalidatePath("/ar", "layout");
  if (id) {
    revalidatePath(`/fr/admin/catalogue/produits/${id}`);
    revalidatePath(`/ar/admin/catalogue/produits/${id}`);
    revalidatePath(`/fr/admin/catalogue/coffrets/${id}`);
    revalidatePath(`/ar/admin/catalogue/coffrets/${id}`);
  }
}

export async function createProductAction(formData: FormData) {
  const session = await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const nameFr = String(formData.get("nameFr") ?? "").trim() || "Nouveau produit";
  const nameAr = String(formData.get("nameAr") ?? "").trim();
  const item = await createCatalogItem({
    kind: "product",
    nameFr,
    actorId: session.user.id,
  });
  if (nameAr) {
    const draftId = item.id
      ? (
          await prisma.catalogItem.findUnique({ where: { id: item.id } })
        )?.draftRevisionId
      : null;
    if (draftId) {
      await prisma.catalogTranslation.update({
        where: { revisionId_locale: { revisionId: draftId, locale: "ar" } },
        data: { name: nameAr },
      });
    }
  }
  redirect(`/${locale}/admin/catalogue/produits/${item.id}`);
}

export async function createPackAction(formData: FormData) {
  const session = await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const nameFr = String(formData.get("nameFr") ?? "").trim() || "Nouveau coffret";
  const item = await createCatalogItem({
    kind: "pack",
    nameFr,
    actorId: session.user.id,
  });
  redirect(`/${locale}/admin/catalogue/coffrets/${item.id}`);
}

export async function saveProductDraftAction(formData: FormData) {
  const session = await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const priceRaw = String(formData.get("priceDh") ?? "");
  const priceMinor = priceRaw.trim() ? parseDhToMinor(priceRaw) : null;
  const kindPath = String(formData.get("kind") ?? "product") === "pack"
    ? "coffrets"
    : "produits";
  const tab = String(formData.get("tab") ?? "info");
  if (priceRaw.trim() && priceMinor == null) {
    redirect(
      `/${locale}/admin/catalogue/${kindPath}/${itemId}?tab=${tab}&error=invalid_price`,
    );
  }

  try {
  await saveDraft({
    itemId,
    expectedVersion: Number(formData.get("version") ?? 0),
    actorId: session.user.id,
    slug: slugify(String(formData.get("slug") ?? "")),
    sku: String(formData.get("sku") ?? "").trim(),
    nameFr: String(formData.get("nameFr") ?? ""),
    nameAr: String(formData.get("nameAr") ?? ""),
    shortFr: String(formData.get("shortFr") ?? ""),
    shortAr: String(formData.get("shortAr") ?? ""),
    detailsFr: String(formData.get("detailsFr") ?? ""),
    detailsAr: String(formData.get("detailsAr") ?? ""),
    textureFr: String(formData.get("textureFr") ?? ""),
    textureAr: String(formData.get("textureAr") ?? ""),
    compositionFr: String(formData.get("compositionFr") ?? ""),
    compositionAr: String(formData.get("compositionAr") ?? ""),
    usageFr: String(formData.get("usageFr") ?? ""),
    usageAr: String(formData.get("usageAr") ?? ""),
    seoTitleFr: String(formData.get("seoTitleFr") ?? ""),
    seoTitleAr: String(formData.get("seoTitleAr") ?? ""),
    seoDescriptionFr: String(formData.get("seoDescriptionFr") ?? ""),
    seoDescriptionAr: String(formData.get("seoDescriptionAr") ?? ""),
    storyHeadingFr: String(formData.get("storyHeadingFr") ?? ""),
    storyHeadingAr: String(formData.get("storyHeadingAr") ?? ""),
    storyBodyFr: String(formData.get("storyBodyFr") ?? ""),
    storyBodyAr: String(formData.get("storyBodyAr") ?? ""),
    featured: formData.get("featured") === "on",
    categoryIds: (() => {
      const ids = formData.getAll("categoryId").map(String).filter(Boolean);
      const primary = String(formData.get("primaryCategoryId") ?? "");
      if (primary && !ids.includes(primary)) ids.unshift(primary);
      return [...new Set(ids)];
    })(),
    primaryCategoryId: String(formData.get("primaryCategoryId") ?? "") || undefined,
    complementIds: formData.has("complementsPresent")
      ? formData.getAll("complementId").map(String)
      : undefined,
    priceMinor,
    orderable: formData.get("orderable") === "on",
  });
  } catch (error) {
    const message = error instanceof Error ? error.message : "save_failed";
    const code =
      message === "CONFLICT"
        ? "conflict"
        : message === "SLUG_TAKEN"
          ? "slug"
          : "save_failed";
    redirect(
      `/${locale}/admin/catalogue/${kindPath}/${itemId}?tab=${tab}&error=${code}`,
    );
  }
  refresh(locale, itemId);
  redirect(
    `/${locale}/admin/catalogue/${kindPath}/${itemId}?tab=${tab}&saved=1`,
  );
}

export async function publishProductAction(formData: FormData) {
  const session = await requirePermission("catalog.publish");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const kindPath = String(formData.get("kind") ?? "product") === "pack"
    ? "coffrets"
    : "produits";
  const priceRaw = String(formData.get("priceDh") ?? "");
  const priceMinor = priceRaw.trim() ? parseDhToMinor(priceRaw) : null;
  if (formData.has("nameFr")) {
    if (priceRaw.trim() && priceMinor == null) {
      redirect(`/${locale}/admin/catalogue/${kindPath}/${itemId}?error=invalid_price`);
    }
    try {
      await saveDraft({
        itemId,
        expectedVersion: Number(formData.get("version") ?? 0),
        actorId: session.user.id,
        slug: slugify(String(formData.get("slug") ?? "")),
        sku: String(formData.get("sku") ?? "").trim(),
        nameFr: String(formData.get("nameFr") ?? ""),
        nameAr: String(formData.get("nameAr") ?? ""),
        shortFr: String(formData.get("shortFr") ?? ""),
        shortAr: String(formData.get("shortAr") ?? ""),
        detailsFr: String(formData.get("detailsFr") ?? ""),
        detailsAr: String(formData.get("detailsAr") ?? ""),
        textureFr: String(formData.get("textureFr") ?? ""),
        textureAr: String(formData.get("textureAr") ?? ""),
        compositionFr: String(formData.get("compositionFr") ?? ""),
        compositionAr: String(formData.get("compositionAr") ?? ""),
        usageFr: String(formData.get("usageFr") ?? ""),
        usageAr: String(formData.get("usageAr") ?? ""),
        seoTitleFr: String(formData.get("seoTitleFr") ?? ""),
        seoTitleAr: String(formData.get("seoTitleAr") ?? ""),
        seoDescriptionFr: String(formData.get("seoDescriptionFr") ?? ""),
        seoDescriptionAr: String(formData.get("seoDescriptionAr") ?? ""),
        storyHeadingFr: String(formData.get("storyHeadingFr") ?? ""),
        storyHeadingAr: String(formData.get("storyHeadingAr") ?? ""),
        storyBodyFr: String(formData.get("storyBodyFr") ?? ""),
        storyBodyAr: String(formData.get("storyBodyAr") ?? ""),
        featured: formData.get("featured") === "on",
        categoryIds: (() => {
          const ids = formData.getAll("categoryId").map(String).filter(Boolean);
          const primary = String(formData.get("primaryCategoryId") ?? "");
          if (primary && !ids.includes(primary)) ids.unshift(primary);
          return [...new Set(ids)];
        })(),
        primaryCategoryId: String(formData.get("primaryCategoryId") ?? "") || undefined,
        complementIds: formData.has("complementsPresent")
          ? formData.getAll("complementId").map(String)
          : undefined,
        priceMinor,
        orderable: formData.get("orderable") === "on",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "save_failed";
      const code = message === "CONFLICT" ? "conflict" : "publish_failed";
      redirect(`/${locale}/admin/catalogue/${kindPath}/${itemId}?error=${code}`);
    }
  }
  const latest = await prisma.catalogItem.findUnique({ where: { id: itemId } });
  try {
    await publishItem({
      itemId,
      expectedVersion: latest?.version ?? Number(formData.get("version") ?? 0),
      actorId: session.user.id,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "publish_failed";
    const code = message === "CONFLICT" ? "conflict" : "publish_failed";
    redirect(`/${locale}/admin/catalogue/${kindPath}/${itemId}?error=${code}`);
  }
  refresh(locale, itemId);
}

export async function unpublishProductAction(formData: FormData) {
  const session = await requirePermission("catalog.publish");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  await unpublishItem(itemId, session.user.id);
  refresh(locale, itemId);
}

export async function createCategoryAction(formData: FormData) {
  const session = await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const nameFr = String(formData.get("nameFr") ?? "").trim();
  const nameAr = String(formData.get("nameAr") ?? "").trim();
  let slug = slugify(nameFr);
  if (!nameFr || !nameAr || !slug) throw new Error("INVALID_CATEGORY");
  const existingSlug = await prisma.category.findUnique({ where: { slug } });
  if (existingSlug) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const id = `cat-${slug}`;
  const sortOrder = await prisma.category.count();
  await prisma.category.create({
    data: {
      id,
      slug,
      lifecycle: "published",
      sortOrder,
      translations: {
        create: [
          {
            locale: "fr",
            name: nameFr,
            description: String(formData.get("descriptionFr") ?? ""),
          },
          {
            locale: "ar",
            name: nameAr,
            description: String(formData.get("descriptionAr") ?? ""),
          },
        ],
      },
    },
  });
  const { writeAudit } = await import("@/lib/admin/audit");
  await writeAudit({
    actorId: session.user.id,
    action: "category.create",
    entityType: "Category",
    entityId: id,
    summary: `Catégorie créée : ${nameFr}`,
  });
  refresh(locale);
  redirect(`/${locale}/admin/catalogue/categories`);
}

export async function attachMediaAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const assetId = String(formData.get("assetId") ?? "");
  const { ensureDraftRevision } = await import("@/lib/catalog/ensure-draft");
  const draftRevisionId = await ensureDraftRevision(itemId);
  const count = await prisma.catalogMediaLink.count({
    where: { revisionId: draftRevisionId },
  });
  await prisma.catalogMediaLink.create({
    data: {
      revisionId: draftRevisionId,
      assetId,
      role: count === 0 ? "primary" : "alternate",
      position: count,
      isCover: count === 0,
      altFr: String(formData.get("altFr") ?? ""),
      altAr: String(formData.get("altAr") ?? ""),
    },
  });
  refresh(locale, itemId);
}

export async function replaceDraftPhotoAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const linkId = String(formData.get("linkId") ?? "");
  const assetId = String(formData.get("assetId") ?? "");
  const { ensureDraftRevision } = await import("@/lib/catalog/ensure-draft");
  const draftRevisionId = await ensureDraftRevision(itemId);
  const link = await prisma.catalogMediaLink.findUnique({ where: { id: linkId } });
  if (!link || link.revisionId !== draftRevisionId) throw new Error("NOT_FOUND");
  await prisma.catalogMediaLink.update({
    where: { id: linkId },
    data: { assetId },
  });
  refresh(locale, itemId);
}

export async function setCoverAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const linkId = String(formData.get("linkId") ?? "");
  const { ensureDraftRevision } = await import("@/lib/catalog/ensure-draft");
  const draftRevisionId = await ensureDraftRevision(itemId);
  await prisma.catalogMediaLink.updateMany({
    where: { revisionId: draftRevisionId },
    data: { isCover: false },
  });
  await prisma.catalogMediaLink.update({
    where: { id: linkId },
    data: { isCover: true },
  });
  refresh(locale, itemId);
}

export async function archiveProductAction(formData: FormData) {
  const session = await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const { archiveItem } = await import("@/lib/catalog/admin");
  await archiveItem(itemId, session.user.id);
  refresh(locale, itemId);
}

export async function restoreProductAction(formData: FormData) {
  const session = await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const { restoreItem } = await import("@/lib/catalog/admin");
  await restoreItem(itemId, session.user.id);
  refresh(locale, itemId);
}

export async function duplicateProductAction(formData: FormData) {
  const session = await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const { duplicateItem } = await import("@/lib/catalog/admin");
  const created = await duplicateItem(itemId, session.user.id);
  const kind = created.kind === "pack" ? "coffrets" : "produits";
  redirect(`/${locale}/admin/catalogue/${kind}/${created.id}`);
}

export async function moveMediaAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const linkId = String(formData.get("linkId") ?? "");
  const direction = String(formData.get("direction") ?? "");
  const item = await prisma.catalogItem.findUnique({ where: { id: itemId } });
  if (!item?.draftRevisionId) throw new Error("NOT_FOUND");
  const links = await prisma.catalogMediaLink.findMany({
    where: { revisionId: item.draftRevisionId },
    orderBy: { position: "asc" },
  });
  const index = links.findIndex((link) => link.id === linkId);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= links.length) return;
  await prisma.$transaction([
    prisma.catalogMediaLink.update({
      where: { id: links[index].id },
      data: { position: links[swapWith].position },
    }),
    prisma.catalogMediaLink.update({
      where: { id: links[swapWith].id },
      data: { position: links[index].position },
    }),
  ]);
  refresh(locale, itemId);
}

export async function detachMediaAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const linkId = String(formData.get("linkId") ?? "");
  await prisma.catalogMediaLink.delete({ where: { id: linkId } });
  refresh(locale, itemId);
}

export async function setHoverAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const linkId = String(formData.get("linkId") ?? "");
  const item = await prisma.catalogItem.findUnique({ where: { id: itemId } });
  if (!item?.draftRevisionId) throw new Error("NOT_FOUND");
  await prisma.catalogMediaLink.updateMany({
    where: { revisionId: item.draftRevisionId },
    data: { isHover: false },
  });
  await prisma.catalogMediaLink.update({
    where: { id: linkId },
    data: { isHover: true, role: "alternate" },
  });
  refresh(locale, itemId);
}

export async function updateMediaMetaAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const linkId = String(formData.get("linkId") ?? "");
  const allowedRoles = new Set([
    "primary",
    "alternate",
    "contents",
    "detail",
    "contextual",
    "closed",
    "open",
    "top",
    "unboxed",
    "editorial",
  ]);
  const role = String(formData.get("role") ?? "alternate");
  const focalX = Number(formData.get("focalX") ?? 0.5);
  const focalY = Number(formData.get("focalY") ?? 0.5);
  if (!allowedRoles.has(role) || Number.isNaN(focalX) || Number.isNaN(focalY)) {
    throw new Error("INVALID_MEDIA");
  }
  await prisma.catalogMediaLink.update({
    where: { id: linkId },
    data: {
      altFr: String(formData.get("altFr") ?? ""),
      altAr: String(formData.get("altAr") ?? ""),
      focalX: Math.min(1, Math.max(0, focalX)),
      focalY: Math.min(1, Math.max(0, focalY)),
      role,
    },
  });
  refresh(locale, itemId);
}

export async function deleteMediaAssetAction(formData: FormData) {
  await requirePermission("media.delete");
  const locale = String(formData.get("locale") ?? "fr");
  const assetId = String(formData.get("assetId") ?? "");
  const asset = await prisma.mediaAsset.findUnique({
    where: { id: assetId },
    include: { links: true, categories: true, collections: true },
  });
  if (!asset) throw new Error("NOT_FOUND");
  if (asset.links.length || asset.categories.length || asset.collections.length) {
    throw new Error("MEDIA_IN_USE");
  }
  if (asset.storage === "local") {
    const { removeLocalAsset } = await import("@/lib/media/storage");
    await removeLocalAsset(asset.originalKey);
  }
  await prisma.mediaAsset.delete({ where: { id: assetId } });
  refresh(locale);
}

export async function toggleCategoryAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const id = String(formData.get("id") ?? "");
  const field = String(formData.get("field") ?? "");
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new Error("NOT_FOUND");
  if (field === "nav") {
    await prisma.category.update({
      where: { id },
      data: { navVisible: !category.navVisible },
    });
  }
  if (field === "hide") {
    await prisma.category.update({
      where: { id },
      data: { lifecycle: category.lifecycle === "published" ? "draft" : "published" },
    });
  }
  if (field === "archive") {
    const used = await prisma.itemCategory.findMany({ where: { categoryId: id } });
    const reassignTo = String(formData.get("reassignTo") ?? "");
    if (used.length > 0) {
      if (!reassignTo || reassignTo === id) throw new Error("CATEGORY_IN_USE");
      for (const row of used) {
        const already = await prisma.itemCategory.findUnique({
          where: { itemId_categoryId: { itemId: row.itemId, categoryId: reassignTo } },
        });
        if (already) {
          await prisma.itemCategory.delete({
            where: { itemId_categoryId: { itemId: row.itemId, categoryId: id } },
          });
          if (row.isPrimary) {
            await prisma.itemCategory.update({
              where: { itemId_categoryId: { itemId: row.itemId, categoryId: reassignTo } },
              data: { isPrimary: true },
            });
          }
        } else {
          await prisma.itemCategory.update({
            where: { itemId_categoryId: { itemId: row.itemId, categoryId: id } },
            data: { categoryId: reassignTo },
          });
        }
      }
    }
    await prisma.category.update({
      where: { id },
      data: { lifecycle: "archived", navVisible: false },
    });
  }
  if (field === "restore") {
    await prisma.category.update({
      where: { id },
      data: { lifecycle: "published" },
    });
  }
  refresh(locale);
}

export async function renameCategoryAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const id = String(formData.get("id") ?? "");
  const nameFr = String(formData.get("nameFr") ?? "").trim();
  const nameAr = String(formData.get("nameAr") ?? "").trim();
  if (!nameFr || !nameAr) throw new Error("INVALID_CATEGORY");
  await prisma.categoryTranslation.update({
    where: { categoryId_locale: { categoryId: id, locale: "fr" } },
    data: {
      name: nameFr,
      ...(formData.has("descriptionFr")
        ? { description: String(formData.get("descriptionFr") ?? "") }
        : {}),
    },
  });
  await prisma.categoryTranslation.update({
    where: { categoryId_locale: { categoryId: id, locale: "ar" } },
    data: {
      name: nameAr,
      ...(formData.has("descriptionAr")
        ? { description: String(formData.get("descriptionAr") ?? "") }
        : {}),
    },
  });
  refresh(locale);
}

export async function moveCategoryAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const id = String(formData.get("id") ?? "");
  const direction = String(formData.get("direction") ?? "");
  const categories = await prisma.category.findMany({
    where: { lifecycle: { not: "archived" } },
    orderBy: { sortOrder: "asc" },
  });
  const index = categories.findIndex((row) => row.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= categories.length) return;
  await prisma.$transaction([
    prisma.category.update({
      where: { id: categories[index].id },
      data: { sortOrder: categories[swapWith].sortOrder },
    }),
    prisma.category.update({
      where: { id: categories[swapWith].id },
      data: { sortOrder: categories[index].sortOrder },
    }),
  ]);
  refresh(locale);
}

export async function saveHomepageAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  await prisma.homepageConfig.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      heroPublicPath: String(formData.get("heroPublicPath") ?? "") || null,
      headingFr: String(formData.get("headingFr") ?? ""),
      headingAr: String(formData.get("headingAr") ?? ""),
      ctaHref: String(formData.get("ctaHref") ?? "/boutique"),
      featuredProductIdsJson: JSON.stringify(
        String(formData.get("featuredProductIds") ?? "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      ),
      featuredPackIdsJson: JSON.stringify(
        String(formData.get("featuredPackIds") ?? "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      ),
      featuredCategoryIdsJson: JSON.stringify(formData.getAll("featuredCategoryId").map(String)),
      sectionOrderJson: JSON.stringify(
        String(formData.get("sectionOrder") ?? "hero,packs,products,story")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      ),
    },
    update: {
      heroPublicPath: String(formData.get("heroPublicPath") ?? "") || null,
      headingFr: String(formData.get("headingFr") ?? ""),
      headingAr: String(formData.get("headingAr") ?? ""),
      ctaHref: String(formData.get("ctaHref") ?? "/boutique"),
      featuredProductIdsJson: JSON.stringify(
        String(formData.get("featuredProductIds") ?? "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      ),
      featuredPackIdsJson: JSON.stringify(
        String(formData.get("featuredPackIds") ?? "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      ),
      featuredCategoryIdsJson: JSON.stringify(formData.getAll("featuredCategoryId").map(String)),
      sectionOrderJson: JSON.stringify(
        String(formData.get("sectionOrder") ?? "hero,packs,products,story")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      ),
    },
  });
  refresh(locale);
}

export async function savePackRecipeAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const { ensureDraftRevision } = await import("@/lib/catalog/ensure-draft");
  const draftRevisionId = await ensureDraftRevision(itemId);
  const item = await prisma.catalogItem.findUnique({ where: { id: itemId } });
  if (!item || item.kind !== "pack") throw new Error("NOT_FOUND");

  const compositionRaw = String(formData.get("composition") ?? "");
  if (compositionRaw) {
    const parsed = JSON.parse(compositionRaw) as {
      id: string;
      quantity: number;
      isGift: boolean;
    }[];
    const ids = parsed.map((row) => row.id);
    const units = await prisma.catalogItem.findMany({ where: { id: { in: ids } } });
    const byId = new Map(units.map((row) => [row.id, row]));
    for (const row of parsed) {
      const unit = byId.get(row.id);
      if (!unit || unit.kind === "pack" || row.id === itemId) throw new Error("INVALID_RECIPE");
      if (!Number.isInteger(row.quantity) || row.quantity < 1) throw new Error("INVALID_RECIPE");
    }
    await prisma.$transaction([
      prisma.packComponent.deleteMany({ where: { revisionId: draftRevisionId } }),
      ...parsed.map((row, index) =>
        prisma.packComponent.create({
          data: {
            revisionId: draftRevisionId,
            stockUnitId: row.id,
            quantity: row.quantity,
            position: index,
            isGift: Boolean(row.isGift),
          },
        }),
      ),
    ]);
    refresh(locale, itemId);
    return;
  }

  const stockUnitId = String(formData.get("stockUnitId") ?? "");
  const quantity = Number(formData.get("quantity") ?? 1);
  if (!stockUnitId || !Number.isInteger(quantity) || quantity < 1) {
    throw new Error("INVALID_RECIPE");
  }
  if (stockUnitId === itemId) throw new Error("CIRCULAR_RECIPE");
  const unit = await prisma.catalogItem.findUnique({ where: { id: stockUnitId } });
  if (!unit || unit.kind === "pack") throw new Error("INVALID_RECIPE");
  const count = await prisma.packComponent.count({
    where: { revisionId: draftRevisionId },
  });
  await prisma.packComponent.upsert({
    where: {
      revisionId_stockUnitId: {
        revisionId: draftRevisionId,
        stockUnitId,
      },
    },
    create: {
      revisionId: draftRevisionId,
      stockUnitId,
      quantity,
      position: count,
      isGift: formData.get("isGift") === "on",
    },
    update: {
      quantity,
      isGift: formData.get("isGift") === "on",
    },
  });
  refresh(locale, itemId);
}

export async function movePackComponentAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const componentId = String(formData.get("componentId") ?? "");
  const direction = String(formData.get("direction") ?? "up");
  const item = await prisma.catalogItem.findUnique({ where: { id: itemId } });
  if (!item?.draftRevisionId) throw new Error("NOT_FOUND");
  const rows = await prisma.packComponent.findMany({
    where: { revisionId: item.draftRevisionId },
    orderBy: { position: "asc" },
  });
  const index = rows.findIndex((row) => row.id === componentId);
  const swapWith = direction === "down" ? index + 1 : index - 1;
  if (index < 0 || swapWith < 0 || swapWith >= rows.length) {
    refresh(locale, itemId);
    return;
  }
  await prisma.$transaction([
    prisma.packComponent.update({
      where: { id: rows[index].id },
      data: { position: rows[swapWith].position },
    }),
    prisma.packComponent.update({
      where: { id: rows[swapWith].id },
      data: { position: rows[index].position },
    }),
  ]);
  refresh(locale, itemId);
}

export async function removePackComponentAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const componentId = String(formData.get("componentId") ?? "");
  await prisma.packComponent.delete({ where: { id: componentId } });
  refresh(locale, itemId);
}

export async function quickPriceAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const itemId = String(formData.get("itemId") ?? "");
  const priceMinor = parseDhToMinor(String(formData.get("priceDh") ?? ""));
  if (priceMinor == null) throw new Error("INVALID_PRICE");
  await prisma.catalogueCommercial.update({
    where: { id: itemId },
    data: { priceMinor },
  });
  refresh(locale, itemId);
}

export async function bulkCatalogAction(formData: FormData) {
  const session = await requirePermission("catalog.publish");
  const locale = String(formData.get("locale") ?? "fr");
  const itemIds = formData.getAll("itemId").map(String).filter(Boolean);
  const action = String(formData.get("bulkAction") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  for (const itemId of itemIds) {
    if (action === "categorize" && categoryId) {
      await prisma.itemCategory.upsert({
        where: { itemId_categoryId: { itemId, categoryId } },
        create: { itemId, categoryId, isPrimary: false, sortOrder: 99 },
        update: {},
      });
    }
    if (action === "publish") {
      const item = await prisma.catalogItem.findUnique({ where: { id: itemId } });
      if (item) {
        await publishItem({
          itemId,
          expectedVersion: item.version,
          actorId: session.user.id,
        });
      }
    }
  }
  refresh(locale);
}

export async function createInlineCategoryAction(formData: FormData) {
  const session = await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const returnItemId = String(formData.get("returnItemId") ?? "");
  const nameFr = String(formData.get("nameFr") ?? "").trim();
  const nameAr = String(formData.get("nameAr") ?? "").trim();
  const slug = slugify(nameFr);
  if (!nameFr || !nameAr || !slug) throw new Error("INVALID_CATEGORY");
  const id = `cat-${slug}`;
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    const sortOrder = await prisma.category.count();
    await prisma.category.create({
      data: {
        id,
        slug,
        lifecycle: "published",
        sortOrder,
        translations: {
          create: [
            { locale: "fr", name: nameFr, description: "" },
            { locale: "ar", name: nameAr, description: "" },
          ],
        },
      },
    });
    const { writeAudit } = await import("@/lib/admin/audit");
    await writeAudit({
      actorId: session.user.id,
      action: "category.create",
      entityType: "Category",
      entityId: id,
      summary: `Catégorie créée : ${nameFr}`,
    });
  }
  if (returnItemId) {
    await prisma.itemCategory.upsert({
      where: { itemId_categoryId: { itemId: returnItemId, categoryId: id } },
      create: { itemId: returnItemId, categoryId: id, isPrimary: false, sortOrder: 99 },
      update: {},
    });
    refresh(locale, returnItemId);
    redirect(`/${locale}/admin/catalogue/produits/${returnItemId}?tab=info&saved=1`);
  }
  refresh(locale);
  redirect(`/${locale}/admin/catalogue/categories`);
}

export async function saveCollectionAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const id = String(formData.get("id") ?? "");
  const nameFr = String(formData.get("nameFr") ?? "").trim();
  const nameAr = String(formData.get("nameAr") ?? "").trim();
  const descriptionFr = String(formData.get("descriptionFr") ?? "");
  const descriptionAr = String(formData.get("descriptionAr") ?? "");
  const featuredPackId = String(formData.get("featuredPackId") ?? "") || null;
  const itemIds = String(formData.get("itemIds") ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (!id || !nameFr || !nameAr) throw new Error("INVALID_COLLECTION");
  await prisma.collection.update({
    where: { id },
    data: {
      featuredPackId,
      navVisible: formData.get("navVisible") === "on",
      translations: {
        update: [
          {
            where: { collectionId_locale: { collectionId: id, locale: "fr" } },
            data: { name: nameFr, description: descriptionFr },
          },
          {
            where: { collectionId_locale: { collectionId: id, locale: "ar" } },
            data: { name: nameAr, description: descriptionAr },
          },
        ],
      },
    },
  });
  await prisma.collectionEntry.deleteMany({ where: { collectionId: id } });
  for (const [index, itemId] of itemIds.entries()) {
    await prisma.collectionEntry.create({
      data: { collectionId: id, itemId, sortOrder: index },
    });
  }
  refresh(locale);
}

export async function createCollectionAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const nameFr = String(formData.get("nameFr") ?? "").trim();
  const nameAr = String(formData.get("nameAr") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const slug = slugify(slugInput || nameFr);
  if (!nameFr || !nameAr || !slug) throw new Error("INVALID_COLLECTION");
  const id = `col-${slug}`;
  await prisma.collection.create({
    data: {
      id,
      slug,
      lifecycle: "published",
      translations: {
        create: [
          { locale: "fr", name: nameFr },
          { locale: "ar", name: nameAr },
        ],
      },
    },
  });
  refresh(locale);
  redirect(`/${locale}/admin/catalogue/collections/${id}`);
}

export async function toggleCollectionAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const id = String(formData.get("id") ?? "");
  const field = String(formData.get("field") ?? "");
  const collection = await prisma.collection.findUnique({ where: { id } });
  if (!collection) throw new Error("NOT_FOUND");
  if (field === "hide") {
    await prisma.collection.update({
      where: { id },
      data: {
        lifecycle: collection.lifecycle === "published" ? "draft" : "published",
      },
    });
  }
  if (field === "archive") {
    await prisma.collection.update({
      where: { id },
      data: { lifecycle: "archived", navVisible: false },
    });
  }
  if (field === "restore") {
    await prisma.collection.update({
      where: { id },
      data: { lifecycle: "published" },
    });
  }
  refresh(locale);
}

export async function moveCollectionAction(formData: FormData) {
  await requirePermission("catalog.write");
  const locale = String(formData.get("locale") ?? "fr");
  const id = String(formData.get("id") ?? "");
  const direction = String(formData.get("direction") ?? "");
  const collections = await prisma.collection.findMany({
    where: { lifecycle: { not: "archived" } },
    orderBy: { sortOrder: "asc" },
  });
  const index = collections.findIndex((row) => row.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= collections.length) return;
  await prisma.$transaction([
    prisma.collection.update({
      where: { id: collections[index].id },
      data: { sortOrder: collections[swapWith].sortOrder },
    }),
    prisma.collection.update({
      where: { id: collections[swapWith].id },
      data: { sortOrder: collections[index].sortOrder },
    }),
  ]);
  refresh(locale);
}
