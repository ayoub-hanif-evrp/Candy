import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { CommerceErrorCode, commerceError } from "@/lib/commerce/contracts";
import { rateLimit } from "@/lib/commerce/rate-limit";

export const runtime = "nodejs";

/** Public status by order reference only — no address/phone. */
export async function GET(request: Request) {
  const limited = rateLimit(
    `track:${request.headers.get("x-forwarded-for") ?? "local"}`,
    30,
    60_000,
  );
  if (!limited.ok) {
    return NextResponse.json(
      commerceError(CommerceErrorCode.RATE_LIMITED, "Too many requests."),
      { status: 429 },
    );
  }

  const ref = new URL(request.url).searchParams.get("ref")?.trim().toUpperCase();
  if (!ref || ref.length < 8) {
    return NextResponse.json(
      commerceError(CommerceErrorCode.NOT_FOUND, "Order not found."),
      { status: 404 },
    );
  }

  const order = await prisma.order.findUnique({
    where: { publicRef: ref },
    select: {
      publicRef: true,
      status: true,
      createdAt: true,
      totalMinor: true,
      currency: true,
      locale: true,
    },
  });

  if (!order) {
    return NextResponse.json(
      commerceError(CommerceErrorCode.NOT_FOUND, "Order not found."),
      { status: 404 },
    );
  }

  return NextResponse.json({
    ok: true,
    publicRef: order.publicRef,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    totalMinor: order.totalMinor,
    currency: order.currency,
  });
}
