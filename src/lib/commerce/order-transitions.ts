import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  consumeReservation,
  demandFromOrderLines,
  releaseReservation,
  reserveForOrder,
  restockAfterInspection,
} from "./inventory";

const ALLOWED: Record<OrderStatus, OrderStatus[]> = {
  PENDING_CONFIRMATION: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_FOR_DISPATCH", "CANCELLED"],
  READY_FOR_DISPATCH: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED", "DELIVERY_FAILED"],
  DELIVERED: [],
  CANCELLED: [],
  DELIVERY_FAILED: ["RETURN_EXPECTED", "DELIVERED"],
  RETURN_EXPECTED: ["RETURN_RECEIVED"],
  RETURN_RECEIVED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED[from]?.includes(to) ?? false;
}

export async function transitionOrder(params: {
  orderId: string;
  toStatus: OrderStatus;
  actorId?: string;
  reason?: string;
}) {
  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: { lines: true },
  });
  if (!order) throw new Error("ORDER_NOT_FOUND");
  if (!canTransition(order.status, params.toStatus)) {
    throw new Error(`INVALID_TRANSITION:${order.status}->${params.toStatus}`);
  }

  const demand = demandFromOrderLines(
    order.lines.map((line) => ({
      itemId: line.itemId,
      kind: line.kind,
      quantity: line.quantity,
      componentsJson: line.componentsJson,
    })),
  );

  if (params.toStatus === "CONFIRMED") {
    await reserveForOrder(order.id, demand, params.actorId);
  }

  if (
    params.toStatus === "CANCELLED" &&
    ["CONFIRMED", "PREPARING", "READY_FOR_DISPATCH"].includes(order.status)
  ) {
    await releaseReservation(order.id, demand, params.actorId);
  }

  if (params.toStatus === "DISPATCHED") {
    await consumeReservation(order.id, demand, params.actorId);
  }

  if (params.toStatus === "RETURN_RECEIVED") {
    // Restock only when operator confirms inspection via reason containing restock
    if (params.reason?.includes("restock:yes")) {
      await restockAfterInspection(
        order.id,
        demand,
        params.actorId,
        params.reason,
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: order.id },
      data: { status: params.toStatus },
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: params.toStatus,
        actorId: params.actorId,
        reason: params.reason,
      },
    });
    return updated;
  });
}
