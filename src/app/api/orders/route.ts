import { NextResponse } from "next/server";
import {
  CommerceErrorCode,
  commerceError,
  submitRequestSchema,
} from "@/lib/commerce/contracts";
import { submitOrder } from "@/lib/commerce/submit";
import { rateLimit } from "@/lib/commerce/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limited = rateLimit(
    `orders:${request.headers.get("x-forwarded-for") ?? "local"}`,
    20,
    60_000,
  );
  if (!limited.ok) {
    return NextResponse.json(
      commerceError(CommerceErrorCode.RATE_LIMITED, "Too many order requests."),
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

  const parsed = submitRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      commerceError(CommerceErrorCode.INVALID_INPUT, "Invalid order request.", {
        issues: parsed.error.issues.map((i) => i.message),
      }),
      { status: 400 },
    );
  }

  const result = await submitOrder(parsed.data);
  const status = result.ok
    ? 201
    : result.code === CommerceErrorCode.ORDER_DISABLED
      ? 403
      : result.code === CommerceErrorCode.IDEMPOTENCY_CONFLICT
        ? 409
        : result.code === CommerceErrorCode.REQUOTE_REQUIRED
          ? 409
          : result.code === CommerceErrorCode.TEMPORARY_FAILURE
            ? 503
            : 422;
  return NextResponse.json(result, { status });
}
