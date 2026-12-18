import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isOrderingEnabled } from "@/lib/commerce/order-mode";

export const runtime = "nodejs";

export async function GET() {
  if (!isOrderingEnabled()) {
    return NextResponse.json({ zones: [] });
  }
  const zones = await prisma.deliveryZone.findMany({
    where: { enabled: true },
    orderBy: { key: "asc" },
    select: {
      key: true,
      labelFr: true,
      labelAr: true,
      feeMinor: true,
    },
  });
  return NextResponse.json({ zones });
}
