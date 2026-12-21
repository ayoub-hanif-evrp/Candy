import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function loadAdminItem(itemId: string) {
  const item = await prisma.catalogItem.findUnique({
    where: { id: itemId },
    include: {
      categories: { include: { category: { include: { translations: true } } } },
      complementsFrom: true,
    },
  });
  if (!item) return null;
  const revisionId = item.draftRevisionId ?? item.publishedRevisionId;
  const revision = revisionId
    ? await prisma.catalogRevision.findUnique({
        where: { id: revisionId },
        include: {
          translations: true,
          media: { orderBy: { position: "asc" }, include: { asset: true } },
          components: { orderBy: { position: "asc" } },
        },
      })
    : null;
  const commercial =
    item.kind === "accessory"
      ? null
      : await prisma.catalogueCommercial.findUnique({ where: { id: item.id } });
  return { item, revision, commercial };
}

export async function listAdminItems(params: {
  kind: "product" | "pack";
  q?: string;
  status?: string;
  missing?: string;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}) {
  const pageSize = params.pageSize ?? 20;
  const page = Math.max(1, params.page ?? 1);
  const items = await prisma.catalogItem.findMany({
    where: {
      kind: params.kind,
      ...(params.categoryId
        ? { categories: { some: { categoryId: params.categoryId } } }
        : {}),
      ...(params.status === "all"
        ? {}
        : params.status && params.status !== "active"
          ? { lifecycle: params.status as "draft" | "published" | "archived" }
          : { lifecycle: { not: "archived" } }),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      categories: { include: { category: { include: { translations: true } } } },
    },
  });

  const revisionIds = items
    .map((item) => item.draftRevisionId ?? item.publishedRevisionId)
    .filter((id): id is string => Boolean(id));
  const revisions = revisionIds.length
    ? await prisma.catalogRevision.findMany({
        where: { id: { in: revisionIds } },
        include: {
          translations: true,
          media: { include: { asset: true }, orderBy: { position: "asc" } },
          components: true,
        },
      })
    : [];
  const revisionById = new Map(revisions.map((row) => [row.id, row]));
  const commercial = await prisma.catalogueCommercial.findMany({
    where: { id: { in: items.map((item) => item.id) } },
  });
  const commercialById = new Map(commercial.map((row) => [row.id, row]));

  const q = params.q?.trim().toLowerCase() ?? "";
  const filtered = items.filter((item) => {
    const revision = revisionById.get(item.draftRevisionId ?? item.publishedRevisionId ?? "");
    const fr = revision?.translations.find((row) => row.locale === "fr");
    const ar = revision?.translations.find((row) => row.locale === "ar");
    const haystack = `${item.sku} ${item.slug} ${fr?.name ?? ""} ${ar?.name ?? ""}`.toLowerCase();
    if (q && !haystack.includes(q)) return false;
    if (params.missing === "image" && !(revision?.media.length)) return false;
    if (params.missing === "translation" && fr?.name && ar?.name) return false;
    return true;
  });

  const start = (page - 1) * pageSize;
  return {
    total: filtered.length,
    page,
    pageSize,
    rows: filtered.slice(start, start + pageSize).map((item) => {
      const revision = revisionById.get(item.draftRevisionId ?? item.publishedRevisionId ?? "");
      const cover = revision?.media.find((media) => media.isCover) ?? revision?.media[0];
      return {
        item,
        revision,
        cover,
        commercial: commercialById.get(item.id) ?? null,
      };
    }),
  };
}

export async function listActiveStockUnits() {
  const items = await prisma.catalogItem.findMany({
    where: { lifecycle: { not: "archived" }, kind: { in: ["product", "accessory"] } },
    select: { id: true },
  });
  const ids = items.map((item) => item.id);
  return prisma.stockUnit.findMany({
    where: { id: { in: ids } },
    orderBy: { id: "asc" },
  });
}

export async function stockUnitLabels(locale: string) {
  const items = await prisma.catalogItem.findMany({
    where: { kind: { in: ["product", "accessory"] } },
    include: {
      revisions: {
        include: { translations: true },
        orderBy: { revisionNumber: "desc" },
        take: 1,
      },
    },
  });
  return new Map(
    items.map((item) => [
      item.id,
      item.revisions[0]?.translations.find((row) => row.locale === locale)?.name ?? item.sku,
    ]),
  );
}

export const visibleMediaWhere: Prisma.MediaAssetWhereInput = {
  OR: [
    { storage: { not: "local" } },
    { links: { none: {} } },
    {
      links: {
        some: { revision: { item: { lifecycle: { not: "archived" } } } },
      },
    },
    { categories: { some: {} } },
    { collections: { some: {} } },
  ],
};

export async function loadPackComponentSummaries(
  locale: string,
  stockUnitIds: string[],
) {
  const ids = [...new Set(stockUnitIds)];
  if (!ids.length) return new Map<string, { id: string; name: string; thumb?: string }>();
  const items = await prisma.catalogItem.findMany({
    where: { id: { in: ids } },
    include: {
      revisions: {
        include: {
          translations: true,
          media: { include: { asset: true }, orderBy: { position: "asc" } },
        },
        orderBy: { revisionNumber: "desc" },
        take: 1,
      },
    },
  });
  return new Map(
    items.map((item) => {
      const revision = item.revisions[0];
      const cover = revision?.media.find((row) => row.isCover) ?? revision?.media[0];
      return [
        item.id,
        {
          id: item.id,
          name:
            revision?.translations.find((row) => row.locale === locale)?.name ??
            item.sku,
          thumb: cover?.asset.thumbPath,
        },
      ];
    }),
  );
}
