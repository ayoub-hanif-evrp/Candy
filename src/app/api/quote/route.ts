import { NextResponse } from "next/server";
import {
  CommerceErrorCode,
  commerceError,
  quoteRequestSchema,
} from "@/lib/commerce/contracts";
import { buildQuote } from "@/lib/commerce/quote";
import { rateLimit } from "@/lib/commerce/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limited = rateLimit(
    `quote:${request.headers.get("x-forwarded-for") ?? "local"}`,
    60,
    60_000,
  );
  if (!limited.ok) {
    return NextResponse.json(
      commerceError(CommerceErrorCode.RATE_LIMITED, "Too many quote requests."),
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      commerceError(CommerceErrorCode.INVALID_INPUT, "Invalid JSON body."),
      { status: 400 },
    );
  }

  const parsed = quoteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      commerceError(CommerceErrorCode.INVALID_INPUT, "Invalid quote request.", {
        issues: parsed.error.issues.map((i) => i.message),
      }),
      { status: 400 },
    );
  }

  const result = await buildQuote(parsed.data);
  const status = result.ok
    ? 200
    : result.code === CommerceErrorCode.ORDER_DISABLED
      ? 403
      : result.code === CommerceErrorCode.UNSUPPORTED_ZONE
        ? 422
        : 422;
  return NextResponse.json(result, { status });
}
