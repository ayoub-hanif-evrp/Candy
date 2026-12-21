import { z } from "zod";

export const CommerceErrorCode = {
  ORDER_DISABLED: "ORDER_DISABLED",
  INVALID_INPUT: "INVALID_INPUT",
  ITEM_UNAVAILABLE: "ITEM_UNAVAILABLE",
  UNSUPPORTED_ZONE: "UNSUPPORTED_ZONE",
  REQUOTE_REQUIRED: "REQUOTE_REQUIRED",
  RATE_LIMITED: "RATE_LIMITED",
  TEMPORARY_FAILURE: "TEMPORARY_FAILURE",
  IDEMPOTENCY_CONFLICT: "IDEMPOTENCY_CONFLICT",
  NOT_FOUND: "NOT_FOUND",
  UNAUTHORIZED: "UNAUTHORIZED",
  ORDER_RETIRED: "ORDER_RETIRED",
} as const;

export type CommerceErrorCode =
  (typeof CommerceErrorCode)[keyof typeof CommerceErrorCode];

export const cartLineInputSchema = z.object({
  id: z.string().min(1).max(64),
  kind: z.enum(["product", "pack"]),
  quantity: z.number().int().min(1).max(20),
});

export const quoteRequestSchema = z.object({
  lines: z.array(cartLineInputSchema).min(1).max(30),
  zoneKey: z.string().min(1).max(64).optional(),
  locale: z.enum(["fr", "ar"]).default("fr"),
});

export const moneyFieldsSchema = z.object({
  subtotalMinor: z.number().int().nonnegative(),
  shippingMinor: z.number().int().nonnegative(),
  totalMinor: z.number().int().nonnegative(),
  currency: z.literal("MAD"),
});

export const quoteLineSchema = z.object({
  id: z.string(),
  kind: z.enum(["product", "pack"]),
  titleFr: z.string(),
  titleAr: z.string(),
  quantity: z.number().int().positive(),
  unitPriceMinor: z.number().int().nonnegative(),
  lineTotalMinor: z.number().int().nonnegative(),
  orderable: z.boolean(),
  thumbSrc: z.string().optional(),
});

export const quoteResponseSchema = z.object({
  ok: z.literal(true),
  quoteId: z.string(),
  fingerprint: z.string(),
  expiresAt: z.string(),
  lines: z.array(quoteLineSchema),
  money: moneyFieldsSchema,
  zoneKey: z.string().nullable(),
  zoneLabelFr: z.string().nullable(),
  zoneLabelAr: z.string().nullable(),
  orderMode: z.enum(["disabled", "test", "live"]),
  warnings: z.array(z.string()).default([]),
});

export const deliveryFieldsSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(24),
  zoneKey: z.string().min(1).max(64),
  address: z.string().trim().min(5).max(400),
  note: z.string().trim().max(400).optional().or(z.literal("")),
  noticeAccepted: z.literal(true),
});

export const submitRequestSchema = z.object({
  lines: z.array(cartLineInputSchema).min(1).max(30),
  delivery: deliveryFieldsSchema,
  quoteFingerprint: z.string().min(8).max(128),
  expectedTotalMinor: z.number().int().nonnegative(),
  idempotencyKey: z.string().uuid(),
  locale: z.enum(["fr", "ar"]).default("fr"),
});

export const submitSuccessSchema = z.object({
  ok: z.literal(true),
  publicRef: z.string(),
  receiptToken: z.string(),
  status: z.literal("PENDING_CONFIRMATION"),
  totalMinor: z.number().int().nonnegative(),
  currency: z.literal("MAD"),
  orderMode: z.enum(["test", "live"]),
});

export const commerceErrorSchema = z.object({
  ok: z.literal(false),
  code: z.enum([
    "ORDER_DISABLED",
    "INVALID_INPUT",
    "ITEM_UNAVAILABLE",
    "UNSUPPORTED_ZONE",
    "REQUOTE_REQUIRED",
    "RATE_LIMITED",
    "TEMPORARY_FAILURE",
    "IDEMPOTENCY_CONFLICT",
    "NOT_FOUND",
    "UNAUTHORIZED",
    "ORDER_RETIRED",
  ]),
  message: z.string(),
  details: z.record(z.string(), z.unknown()).optional(),
});

export type QuoteRequest = z.infer<typeof quoteRequestSchema>;
export type QuoteResponse = z.infer<typeof quoteResponseSchema>;
export type SubmitRequest = z.infer<typeof submitRequestSchema>;
export type SubmitSuccess = z.infer<typeof submitSuccessSchema>;
export type CommerceError = z.infer<typeof commerceErrorSchema>;
export type QuoteLine = z.infer<typeof quoteLineSchema>;

export function commerceError(
  code: CommerceErrorCode,
  message: string,
  details?: Record<string, unknown>,
): CommerceError {
  return { ok: false, code, message, details };
}
