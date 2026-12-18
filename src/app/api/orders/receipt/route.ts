import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { CommerceErrorCode, commerceError } from "@/lib/commerce/contracts";

export const runtime = "nodejs";

/** Safe receipt lookup by opaque token — no PII list enumeration. */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token || token.length < 16) {
    return NextResponse.json(
      commerceError(CommerceErrorCode.NOT_FOUND, "Receipt not found."),
      { status: 404 },
    );
  }

  const order = await prisma.order.findUnique({
    where: { receiptToken: token },
    include: { lines: { orderBy: { sortOrder: "asc" } } },
  });

  if (!order) {
    return NextResponse.json(
      commerceError(CommerceErrorCode.NOT_FOUND, "Receipt not found."),
      { status: 404 },
    );
  }

  return NextResponse.json({
    ok: true,
    publicRef: order.publicRef,
    status: order.status,
    totalMinor: order.totalMinor,
    currency: order.currency,
    shippingMinor: order.shippingMinor,
    subtotalMinor: order.subtotalMinor,
    locale: order.locale,
    zoneLabelFr: order.zoneLabelFr,
    zoneLabelAr: order.zoneLabelAr,
    orderMode: order.orderMode,
    lines: order.lines.map((line) => ({
      titleFr: line.titleFr,
      titleAr: line.titleAr,
      quantity: line.quantity,
      lineTotalMinor: line.lineTotalMinor,
    })),
  });
}
