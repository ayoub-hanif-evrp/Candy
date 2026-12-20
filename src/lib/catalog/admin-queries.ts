import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { availableOf } from "@/lib/commerce/inventory";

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
  const stock =
    item.kind === "pack"
      ? null
      : await prisma.stockUnit.findUnique({ where: { id: item.id } });
  return { item, revision, commercial, stock };
}

export async function listAdminItems(params: {
  kind: "product" | "pack";
  q?: string;
  status?: string;
  missing?: string;
  page?: number;
  pageSize?: number;
}) {
  const pageSize = params.pageSize ?? 20;
  const page = Math.max(1, params.page ?? 1);
  const items = await prisma.catalogItem.findMany({
    where: {
      kind: params.kind,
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
  const stock = await prisma.stockUnit.findMany();
  const stockById = new Map(stock.map((row) => [row.id, row]));

  const q = params.q?.trim().toLowerCase() ?? "";
  const filtered = items.filter((item) => {
    const revision = revisionById.get(item.draftRevisionId ?? item.publishedRevisionId ?? "");
    const fr = revision?.translations.find((row) => row.locale === "fr");
    const ar = revision?.translations.find((row) => row.locale === "ar");
    const haystack = `${item.sku} ${item.slug} ${fr?.name ?? ""} ${ar?.name ?? ""}`.toLowerCase();
    if (q && !haystack.includes(q)) return false;
    if (params.missing === "image" && !(revision?.media.length)) return false;
    if (params.missing === "translation" && fr?.name && ar?.name) return false;
    if (params.missing === "low") {
      if (item.kind === "pack") return false;
      const unit = stockById.get(item.id);
      if (!unit) return false;
      if (availableOf(unit.onHand, unit.reserved) > unit.lowStock) return false;
    }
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
      const unit = stockById.get(item.id);
      return {
        item,
        revision,
        cover,
        commercial: commercialById.get(item.id) ?? null,
        available: unit ? availableOf(unit.onHand, unit.reserved) : null,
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

export function packPossibleCount(
  components: { stockUnitId: string; quantity: number }[],
  stock: Map<string, { onHand: number; reserved: number }>,
) {
  if (!components.length) return { boxes: 0, limiting: null as string | null };
  const needed = new Map<string, number>();
  for (const component of components) {
    needed.set(
      component.stockUnitId,
      (needed.get(component.stockUnitId) ?? 0) + Math.max(1, component.quantity),
    );
  }
  let boxes = Number.POSITIVE_INFINITY;
  let limiting: string | null = null;
  for (const [stockUnitId, quantity] of needed) {
    const unit = stock.get(stockUnitId);
    const available = unit ? availableOf(unit.onHand, unit.reserved) : 0;
    const possible = Math.floor(available / quantity);
    if (possible < boxes) {
      boxes = possible;
      limiting = stockUnitId;
    }
  }
  return { boxes: Number.isFinite(boxes) ? boxes : 0, limiting };
}
