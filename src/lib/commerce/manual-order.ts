import { prisma } from "@/lib/db";
import type { ItemKind } from "@prisma/client";
import { parseDhToMinor } from "@/lib/money-parse";
import { normalizeMoroccanPhone } from "./phone";
import { getOrderMode } from "./order-mode";
import { makePublicRef, makeReceiptToken } from "./fingerprint";
import { writeAudit } from "@/lib/admin/audit";

export type ManualOrderLineInput = {
  id: string;
  kind: "product" | "pack";
  quantity: number;
  unitPriceDh: string;
};

export type ManualOrderInput = {
  locale: string;
  actorId: string;
  idempotencyKey: string;
  businessDate: string;
  customerName: string;
  phone: string;
  city: string;
  address?: string;
  note?: string;
  shippingDh: string;
  lines: ManualOrderLineInput[];
};

function parseBusinessDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00+01:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function createManualOrder(
  input: ManualOrderInput,
  attempt = 0,
) {
  const mode = getOrderMode();
  if (mode === "disabled") throw new Error("ORDER_DISABLED");

  const existing = await prisma.order.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
  });
  if (existing) return existing;

  const name = input.customerName.trim();
  const city = input.city.trim();
  const phone = normalizeMoroccanPhone(input.phone);
  const businessDate = parseBusinessDate(input.businessDate);
  const shippingMinor = input.shippingDh.trim()
    ? parseDhToMinor(input.shippingDh)
    : 0;
  if (!name || name.length < 2) throw new Error("INVALID_NAME");
  if (!phone) throw new Error("INVALID_PHONE");
  if (!city) throw new Error("INVALID_CITY");
  if (!businessDate) throw new Error("INVALID_DATE");
  if (shippingMinor == null || shippingMinor < 0) throw new Error("INVALID_SHIPPING");
  if (!input.lines.length) throw new Error("EMPTY_LINES");

  const catalogItems = await prisma.catalogItem.findMany({
    where: { id: { in: input.lines.map((line) => line.id) } },
    include: {
      revisions: {
        where: { status: "published" },
        include: { translations: true, components: { orderBy: { position: "asc" } } },
        orderBy: { revisionNumber: "desc" },
        take: 1,
      },
    },
  });
  const byId = new Map(catalogItems.map((item) => [item.id, item]));

  const snapshotLines = input.lines.map((line, index) => {
    const item = byId.get(line.id);
    const revision = item?.revisions[0];
    if (
      !item ||
      item.lifecycle !== "published" ||
      !revision ||
      (item.kind === "pack") !== (line.kind === "pack")
    ) {
      throw new Error("ITEM_UNAVAILABLE");
    }
    const quantity = line.quantity;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      throw new Error("INVALID_QTY");
    }
    const unitPriceMinor = parseDhToMinor(line.unitPriceDh);
    if (unitPriceMinor == null || unitPriceMinor < 0) throw new Error("INVALID_PRICE");
    const titleFr =
      revision.translations.find((row) => row.locale === "fr")?.name ?? item.sku;
    const titleAr =
      revision.translations.find((row) => row.locale === "ar")?.name ?? item.sku;
    const paid = revision.components.filter((row) => !row.isGift);
    const gifts = revision.components.filter((row) => row.isGift);
    return {
      itemId: item.id,
      kind: (item.kind === "pack" ? "pack" : "product") as ItemKind,
      titleFr,
      titleAr,
      quantity,
      unitPriceMinor,
      lineTotalMinor: unitPriceMinor * quantity,
      componentsJson: JSON.stringify({
        componentIds: item.kind === "pack" ? paid.map((row) => row.stockUnitId) : [item.id],
        giftIds: gifts.map((row) => row.stockUnitId),
        componentQuantities: Object.fromEntries(
          (item.kind === "pack" ? paid : [{ stockUnitId: item.id, quantity: 1 }]).map(
            (row) => [row.stockUnitId, row.quantity],
          ),
        ),
        giftQuantities: Object.fromEntries(
          gifts.map((row) => [row.stockUnitId, row.quantity]),
        ),
      }),
      sortOrder: index,
    };
  });

  const subtotalMinor = snapshotLines.reduce((sum, line) => sum + line.lineTotalMinor, 0);
  const zone = await prisma.deliveryZone.findFirst({
    where: {
      OR: [{ key: city }, { labelFr: city }, { labelAr: city }],
    },
  });

  try {
    const order = await prisma.order.create({
      data: {
        publicRef: makePublicRef(),
        receiptToken: makeReceiptToken(),
        idempotencyKey: input.idempotencyKey,
        fingerprint: `admin:${input.idempotencyKey}`,
        status: "PREPARING",
        locale: input.locale,
        customerName: name,
        phoneE164: phone,
        zoneKey: zone?.key ?? city,
        zoneLabelFr: zone?.labelFr ?? city,
        zoneLabelAr: zone?.labelAr ?? city,
        address: input.address?.trim() ?? "",
        note: input.note?.trim() || null,
        subtotalMinor,
        shippingMinor,
        totalMinor: subtotalMinor + shippingMinor,
        orderMode: mode,
        quoteFingerprint: "manual",
        source: "admin",
        businessDate,
        actorId: input.actorId,
        lines: { create: snapshotLines },
        history: {
          create: {
            fromStatus: null,
            toStatus: "PREPARING",
            actorId: input.actorId,
            reason: "admin_recorded",
          },
        },
      },
    });
    await writeAudit({
      actorId: input.actorId,
      action: "order.manual",
      entityType: "Order",
      entityId: order.id,
      summary: `Commande enregistrée ${order.publicRef}`,
    });
    return order;
  } catch (error) {
    const raced = await prisma.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
    });
    if (raced) return raced;
    const message = error instanceof Error ? error.message : String(error);
    if (attempt < 2 && /SQLITE_BUSY|database is locked/i.test(message)) {
      await new Promise((resolve) => setTimeout(resolve, 80));
      return createManualOrder(input, attempt + 1);
    }
    throw error;
  }
}
