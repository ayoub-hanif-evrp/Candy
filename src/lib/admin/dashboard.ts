import { prisma } from "@/lib/db";
import { getOrderMode } from "@/lib/commerce/order-mode";
import { casablancaParts, startOfCasablancaDay } from "@/lib/admin/time";
import { loadPackComponentSummaries } from "@/lib/catalog/admin-queries";
import { loadVisitSeries } from "@/lib/analytics/visits";

function dayKey(date: Date) {
  const parts = casablancaParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function periodStart(days: number) {
  const start = startOfCasablancaDay();
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return start;
}

export async function loadDashboard(days: number, locale: string) {
  const mode = getOrderMode();
  const since = periodStart(days);
  const sourceWhere = {
    source: "admin",
    orderMode: mode === "live" ? "live" : "test",
  };

  const orders = await prisma.order.findMany({
    where: {
      ...sourceWhere,
      OR: [
        { businessDate: { gte: since } },
        { businessDate: null, createdAt: { gte: since } },
      ],
    },
    include: { lines: true },
    orderBy: { createdAt: "desc" },
  });

  const delivered = await prisma.order.findMany({
    where: {
      ...sourceWhere,
      status: "DELIVERED",
      deliveredAt: { gte: since },
    },
    include: { lines: true },
  });

  const collected = await prisma.order.findMany({
    where: {
      ...sourceWhere,
      collectedAt: { gte: since },
      codCollectedMinor: { not: null },
    },
  });

  const inDelivery = orders.filter((order) =>
    ["DISPATCHED", "READY_FOR_DISPATCH"].includes(order.status),
  ).length;
  const deliveredCount = orders.filter((order) => order.status === "DELIVERED").length;
  const collectedMinor = collected.reduce(
    (sum, order) => sum + (order.codCollectedMinor ?? 0),
    0,
  );

  const seriesMap = new Map<string, number>();
  const todayStart = startOfCasablancaDay();
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(todayStart);
    date.setUTCDate(date.getUTCDate() - i);
    seriesMap.set(dayKey(date), 0);
  }
  for (const order of collected) {
    if (!order.collectedAt) continue;
    const key = dayKey(order.collectedAt);
    seriesMap.set(key, (seriesMap.get(key) ?? 0) + (order.codCollectedMinor ?? 0));
  }

  const statusCounts = {
    preparing: orders.filter((order) =>
      ["PREPARING", "CONFIRMED", "PENDING_CONFIRMATION"].includes(order.status),
    ).length,
    shipping: orders.filter((order) =>
      ["DISPATCHED", "READY_FOR_DISPATCH"].includes(order.status),
    ).length,
    delivered: deliveredCount,
    failed: orders.filter((order) =>
      ["DELIVERY_FAILED", "RETURN_EXPECTED", "RETURN_RECEIVED"].includes(order.status),
    ).length,
  };

  const sold = new Map<string, { id: string; name: string; qty: number; kind: string }>();
  for (const order of delivered) {
    for (const line of order.lines) {
      const current = sold.get(line.itemId) ?? {
        id: line.itemId,
        name: locale === "ar" ? line.titleAr : line.titleFr,
        qty: 0,
        kind: line.kind,
      };
      current.qty += line.quantity;
      sold.set(line.itemId, current);
    }
  }
  const soldRows = [...sold.values()].sort((a, b) => b.qty - a.qty).slice(0, 6);
  const thumbs = await loadPackComponentSummaries(
    locale,
    soldRows.map((row) => row.id),
  );
  const visits = await loadVisitSeries(days);

  return {
    visitorsToday: visits.today,
    visitorsPeriod: visits.periodTotal,
    visitSeries: visits.series,
    orderCount: orders.length,
    inDelivery,
    deliveredCount,
    collectedMinor,
    series: [...seriesMap.entries()].map(([day, value]) => ({ day, value })),
    statusCounts,
    recent: orders.slice(0, 5),
    sold: soldRows.map((row) => ({ ...row, thumb: thumbs.get(row.id)?.thumb })),
  };
}
