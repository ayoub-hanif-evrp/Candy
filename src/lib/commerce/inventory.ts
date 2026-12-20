import { prisma } from "@/lib/db";
import type { Prisma, StockReason } from "@prisma/client";
import { getCatalogue } from "@/lib/catalogue";
import type { CommercialOffer } from "./catalogue-commercial";

export function availableOf(onHand: number, reserved: number): number {
  return Math.max(0, onHand - reserved);
}

export async function getStockMap(): Promise<
  Map<string, { onHand: number; reserved: number; available: number; lowStock: number }>
> {
  const rows = await prisma.stockUnit.findMany();
  return new Map(
    rows.map((row) => [
      row.id,
      {
        onHand: row.onHand,
        reserved: row.reserved,
        available: availableOf(row.onHand, row.reserved),
        lowStock: row.lowStock,
      },
    ]),
  );
}

function recipeDemand(offer: CommercialOffer): Map<string, number> {
  const demand = new Map<string, number>();
  const add = (id: string, quantity: number) => {
    demand.set(id, (demand.get(id) ?? 0) + quantity);
  };
  for (const unitId of offer.componentIds) {
    add(unitId, offer.componentQuantities?.[unitId] ?? 1);
  }
  for (const unitId of offer.giftIds) {
    add(unitId, offer.giftQuantities?.[unitId] ?? 1);
  }
  return demand;
}

/** Complete boxes from the scarcest required component, including gifts. */
export function packAvailability(
  offer: CommercialOffer,
  stock: Map<string, { available: number }>,
): number {
  if (offer.kind !== "pack") {
    return stock.get(offer.id)?.available ?? 0;
  }
  const demand = recipeDemand(offer);
  if (demand.size === 0) return 0;
  let min = Number.POSITIVE_INFINITY;
  for (const [unitId, quantity] of demand) {
    if (quantity < 1) return 0;
    const available = stock.get(unitId)?.available ?? 0;
    min = Math.min(min, Math.floor(available / quantity));
  }
  return Number.isFinite(min) ? min : 0;
}

export function canFulfillDemand(
  demand: Map<string, number>,
  stock: Map<string, { available: number }>,
): { ok: true } | { ok: false; shortfalls: { id: string; need: number; available: number }[] } {
  const shortfalls: { id: string; need: number; available: number }[] = [];
  for (const [id, need] of demand) {
    const available = stock.get(id)?.available ?? 0;
    if (available < need) {
      shortfalls.push({ id, need, available });
    }
  }
  if (shortfalls.length) return { ok: false, shortfalls };
  return { ok: true };
}

type Tx = Prisma.TransactionClient;

async function writeMovement(
  tx: Tx,
  params: {
    stockUnitId: string;
    deltaOnHand: number;
    deltaReserved: number;
    reason: StockReason;
    orderId?: string;
    actorId?: string;
    note?: string;
  },
) {
  await tx.stockMovement.create({
    data: {
      stockUnitId: params.stockUnitId,
      deltaOnHand: params.deltaOnHand,
      deltaReserved: params.deltaReserved,
      reason: params.reason,
      orderId: params.orderId,
      actorId: params.actorId,
      note: params.note,
    },
  });
}

export async function adjustStock(params: {
  stockUnitId: string;
  deltaOnHand: number;
  reason: StockReason;
  actorId?: string;
  note?: string;
  orderId?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const unit = await tx.stockUnit.findUnique({
      where: { id: params.stockUnitId },
    });
    if (!unit) throw new Error("STOCK_UNIT_MISSING");
    const nextOnHand = unit.onHand + params.deltaOnHand;
    if (nextOnHand < 0) throw new Error("NEGATIVE_STOCK");
    if (nextOnHand < unit.reserved) throw new Error("ON_HAND_BELOW_RESERVED");

    await tx.stockUnit.update({
      where: { id: params.stockUnitId },
      data: { onHand: nextOnHand },
    });
    await writeMovement(tx, {
      stockUnitId: params.stockUnitId,
      deltaOnHand: params.deltaOnHand,
      deltaReserved: 0,
      reason: params.reason,
      actorId: params.actorId,
      note: params.note,
      orderId: params.orderId,
    });
    return { onHand: nextOnHand, reserved: unit.reserved };
  });
}

/** Atomic reserve on confirm — fails if insufficient available. */
export async function reserveForOrder(
  orderId: string,
  demand: Map<string, number>,
  actorId?: string,
  txClient?: Prisma.TransactionClient,
) {
  const run = async (tx: Prisma.TransactionClient) => {
    const ids = [...demand.keys()];
    const units = await tx.stockUnit.findMany({
      where: { id: { in: ids } },
    });
    const byId = new Map(units.map((u) => [u.id, u]));

    for (const [id, need] of demand) {
      const unit = byId.get(id);
      if (!unit) throw new Error(`STOCK_UNIT_MISSING:${id}`);
      const available = availableOf(unit.onHand, unit.reserved);
      if (available < need) throw new Error(`INSUFFICIENT:${id}`);
    }

    for (const [id, need] of demand) {
      const unit = byId.get(id)!;
      const updated = await tx.stockUnit.updateMany({
        where: {
          id,
          reserved: unit.reserved,
          onHand: { gte: unit.reserved + need },
        },
        data: { reserved: { increment: need } },
      });
      if (updated.count !== 1) throw new Error(`INSUFFICIENT:${id}`);
      await writeMovement(tx, {
        stockUnitId: id,
        deltaOnHand: 0,
        deltaReserved: need,
        reason: "reserve",
        orderId,
        actorId,
      });
    }
  };
  return txClient ? run(txClient) : prisma.$transaction(run);
}

export async function releaseReservation(
  orderId: string,
  demand: Map<string, number>,
  actorId?: string,
  txClient?: Prisma.TransactionClient,
) {
  const run = async (tx: Prisma.TransactionClient) => {
    for (const [id, qty] of demand) {
      const unit = await tx.stockUnit.findUnique({ where: { id } });
      if (!unit) continue;
      const nextReserved = Math.max(0, unit.reserved - qty);
      const updated = await tx.stockUnit.updateMany({
        where: { id, reserved: unit.reserved },
        data: { reserved: nextReserved },
      });
      if (updated.count !== 1) throw new Error(`RELEASE_FAIL:${id}`);
      await writeMovement(tx, {
        stockUnitId: id,
        deltaOnHand: 0,
        deltaReserved: -qty,
        reason: "release",
        orderId,
        actorId,
      });
    }
  };
  return txClient ? run(txClient) : prisma.$transaction(run);
}

/** Dispatch: consume reserved + on-hand once. */
export async function consumeReservation(
  orderId: string,
  demand: Map<string, number>,
  actorId?: string,
  txClient?: Prisma.TransactionClient,
) {
  const run = async (tx: Prisma.TransactionClient) => {
    for (const [id, qty] of demand) {
      const unit = await tx.stockUnit.findUnique({ where: { id } });
      if (!unit) throw new Error(`STOCK_UNIT_MISSING:${id}`);
      if (unit.reserved < qty || unit.onHand < qty) {
        throw new Error(`CONSUME_FAIL:${id}`);
      }
      const updated = await tx.stockUnit.updateMany({
        where: {
          id,
          reserved: { gte: qty },
          onHand: { gte: qty },
        },
        data: {
          reserved: { decrement: qty },
          onHand: { decrement: qty },
        },
      });
      if (updated.count !== 1) throw new Error(`CONSUME_FAIL:${id}`);
      await writeMovement(tx, {
        stockUnitId: id,
        deltaOnHand: -qty,
        deltaReserved: -qty,
        reason: "consume",
        orderId,
        actorId,
      });
    }
  };
  return txClient ? run(txClient) : prisma.$transaction(run);
}

export async function restockAfterInspection(
  orderId: string,
  demand: Map<string, number>,
  actorId?: string,
  note?: string,
  txClient?: Prisma.TransactionClient,
) {
  const run = async (tx: Prisma.TransactionClient) => {
    for (const [id, qty] of demand) {
      const unit = await tx.stockUnit.findUnique({ where: { id } });
      if (!unit) throw new Error(`STOCK_UNIT_MISSING:${id}`);
      await tx.stockUnit.update({
        where: { id },
        data: { onHand: unit.onHand + qty },
      });
      await writeMovement(tx, {
        stockUnitId: id,
        deltaOnHand: qty,
        deltaReserved: 0,
        reason: "return_restock",
        orderId,
        actorId,
        note,
      });
    }
  };
  return txClient ? run(txClient) : prisma.$transaction(run);
}

export function demandFromOrderLines(
  lines: {
    itemId: string;
    kind: "product" | "pack";
    quantity: number;
    componentsJson: string;
  }[],
): Map<string, number> {
  const demand = new Map<string, number>();
  for (const line of lines) {
    const snapshot = JSON.parse(line.componentsJson) as {
      componentIds: string[];
      giftIds: string[];
      componentQuantities?: Record<string, number>;
      giftQuantities?: Record<string, number>;
    };
    for (const id of snapshot.componentIds) {
      const perBox = snapshot.componentQuantities?.[id] ?? 1;
      demand.set(id, (demand.get(id) ?? 0) + perBox * line.quantity);
    }
    for (const id of snapshot.giftIds) {
      const perBox = snapshot.giftQuantities?.[id] ?? 1;
      demand.set(id, (demand.get(id) ?? 0) + perBox * line.quantity);
    }
  }
  return demand;
}

export async function listStockUnitIds(): Promise<string[]> {
  const catalogue = await getCatalogue();
  return [
    ...catalogue.listProducts().map((product) => product.id),
    ...catalogue.listAccessories().map((accessory) => accessory.id),
  ];
}
