import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

const ALLOWED: Record<OrderStatus, OrderStatus[]> = {
  PENDING_CONFIRMATION: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_FOR_DISPATCH", "DISPATCHED", "CANCELLED"],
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
  restock?: boolean;
  deliveredAt?: Date;
}) {
  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
  });
  if (!order) throw new Error("ORDER_NOT_FOUND");
  if (!canTransition(order.status, params.toStatus)) {
    throw new Error(`INVALID_TRANSITION:${order.status}->${params.toStatus}`);
  }

  return prisma.$transaction(async (tx) => {
    const current = await tx.order.findUnique({ where: { id: order.id } });
    if (!current) throw new Error("ORDER_NOT_FOUND");
    if (current.status !== order.status) {
      throw new Error(`STALE_ORDER:${current.status}`);
    }
    if (!canTransition(current.status, params.toStatus)) {
      throw new Error(`INVALID_TRANSITION:${current.status}->${params.toStatus}`);
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        status: params.toStatus,
        deliveredAt:
          params.toStatus === "DELIVERED"
            ? (params.deliveredAt ?? current.deliveredAt ?? new Date())
            : current.deliveredAt,
      },
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: current.status,
        toStatus: params.toStatus,
        actorId: params.actorId,
        reason: params.reason,
      },
    });
    return updated;
  });
}
