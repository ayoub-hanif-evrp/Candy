import { NextResponse } from "next/server";
import { isLikelyBot, recordStorefrontVisit } from "@/lib/analytics/visits";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (isLikelyBot(request.headers.get("user-agent"))) {
    return new NextResponse(null, { status: 204 });
  }
  await recordStorefrontVisit();
  return new NextResponse(null, { status: 204 });
}
