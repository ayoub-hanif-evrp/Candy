import { NextResponse } from "next/server";
import { CommerceErrorCode, commerceError } from "@/lib/commerce/contracts";

export const runtime = "nodejs";

export async function POST() {
  return NextResponse.json(
    commerceError(
      CommerceErrorCode.ORDER_RETIRED,
      "Website orders are retired. Customers agree on WhatsApp; only the admin records a sale.",
    ),
    { status: 410 },
  );
}

export async function GET() {
  return NextResponse.json(
    commerceError(CommerceErrorCode.ORDER_RETIRED, "Website orders are retired."),
    { status: 410 },
  );
}
