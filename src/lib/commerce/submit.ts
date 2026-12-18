import { prisma } from "@/lib/db";
import {
  CommerceErrorCode,
  commerceError,
  type SubmitRequest,
  type SubmitSuccess,
  type CommerceError,
} from "./contracts";
import { buildQuote } from "./quote";
import { normalizeMoroccanPhone } from "./phone";
import { getOrderMode, isOrderingEnabled } from "./order-mode";
import { makePublicRef, makeReceiptToken } from "./fingerprint";
import {
  aggregateComponentDemand,
  resolveOffers,
  toPrismaKind,
} from "./catalogue-commercial";
import { canFulfillDemand, getStockMap } from "./inventory";

export async function submitOrder(
  input: SubmitRequest,
): Promise<SubmitSuccess | CommerceError> {
  if (!isOrderingEnabled()) {
    return commerceError(
      CommerceErrorCode.ORDER_DISABLED,
      "Ordering is disabled.",
    );
  }

  const mode = getOrderMode();
  if (mode === "disabled") {
    return commerceError(CommerceErrorCode.ORDER_DISABLED, "Ordering is disabled.");
  }

  const existing = await prisma.order.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
  });
  if (existing) {
    const sameFingerprint =
      existing.fingerprint ===
      `${input.quoteFingerprint}:${input.expectedTotalMinor}`;
    if (!sameFingerprint && existing.quoteFingerprint !== input.quoteFingerprint) {
      // Compare payload loosely via stored fingerprint field
      const payloadFp = `${input.quoteFingerprint}|${input.expectedTotalMinor}|${input.lines.map((l) => `${l.id}:${l.quantity}`).join(",")}`;
      if (existing.fingerprint !== payloadFp) {
        return commerceError(
          CommerceErrorCode.IDEMPOTENCY_CONFLICT,
          "Idempotency key was reused with a different payload.",
        );
      }
    }
    return {
      ok: true,
      publicRef: existing.publicRef,
      receiptToken: existing.receiptToken,
      status: "PENDING_CONFIRMATION",
      totalMinor: existing.totalMinor,
      currency: "MAD",
      orderMode: existing.orderMode as "test" | "live",
    };
  }

  const phoneE164 = normalizeMoroccanPhone(input.delivery.phone);
  if (!phoneE164) {
    return commerceError(
      CommerceErrorCode.INVALID_INPUT,
      "Phone number is invalid.",
      { field: "phone" },
    );
  }

  const quote = await buildQuote({
    lines: input.lines,
    zoneKey: input.delivery.zoneKey,
    locale: input.locale,
  });
  if (!quote.ok) return quote;

  if (quote.fingerprint !== input.quoteFingerprint) {
    return commerceError(
      CommerceErrorCode.REQUOTE_REQUIRED,
      "Prices or fees changed. Please review the updated total.",
      {
        expectedTotalMinor: quote.money.totalMinor,
        fingerprint: quote.fingerprint,
      },
    );
  }

  if (quote.money.totalMinor !== input.expectedTotalMinor) {
    return commerceError(
      CommerceErrorCode.REQUOTE_REQUIRED,
      "Total no longer matches. Please review.",
      { expectedTotalMinor: quote.money.totalMinor },
    );
  }

  if (!quote.zoneKey) {
    return commerceError(
      CommerceErrorCode.UNSUPPORTED_ZONE,
      "A delivery zone is required.",
    );
  }

  const settings = await prisma.appSettings.findUnique({ where: { id: 1 } });
  if (mode === "live" && !settings?.privacyNoticeApprovedAt) {
    return commerceError(
      CommerceErrorCode.ORDER_DISABLED,
      "Live ordering requires approved privacy notice configuration.",
    );
  }

  const { offers } = await resolveOffers(input.lines);
  const paired = input.lines.map((line, i) => ({
    quantity: line.quantity,
    offer: offers[i],
  }));
  const demand = aggregateComponentDemand(paired);
  const stock = await getStockMap();
  const stockCheck = canFulfillDemand(demand, stock);
  if (!stockCheck.ok) {
    return commerceError(
      CommerceErrorCode.ITEM_UNAVAILABLE,
      "Stock changed. Please review availability.",
      { shortfalls: stockCheck.shortfalls },
    );
  }

  const payloadFp = `${input.quoteFingerprint}|${input.expectedTotalMinor}|${input.lines.map((l) => `${l.id}:${l.quantity}`).join(",")}`;
  const publicRef = makePublicRef();
  const receiptToken = makeReceiptToken();

  try {
    const order = await prisma.order.create({
      data: {
        publicRef,
        receiptToken,
        idempotencyKey: input.idempotencyKey,
        fingerprint: payloadFp,
        status: "PENDING_CONFIRMATION",
        locale: input.locale,
        customerName: input.delivery.customerName.trim(),
        phoneE164,
        zoneKey: quote.zoneKey,
        zoneLabelFr: quote.zoneLabelFr ?? "",
        zoneLabelAr: quote.zoneLabelAr ?? "",
        address: input.delivery.address.trim(),
        note: input.delivery.note?.trim() || null,
        subtotalMinor: quote.money.subtotalMinor,
        shippingMinor: quote.money.shippingMinor,
        totalMinor: quote.money.totalMinor,
        currency: "MAD",
        orderMode: mode,
        quoteFingerprint: quote.fingerprint,
        lines: {
          create: quote.lines.map((line, index) => {
            const offer = offers[index];
            return {
              itemId: line.id,
              kind: toPrismaKind(line.kind),
              titleFr: line.titleFr,
              titleAr: line.titleAr,
              quantity: line.quantity,
              unitPriceMinor: line.unitPriceMinor,
              lineTotalMinor: line.lineTotalMinor,
              componentsJson: JSON.stringify({
                componentIds: offer.componentIds,
                giftIds: offer.giftIds,
              }),
              sortOrder: index,
            };
          }),
        },
        history: {
          create: {
            fromStatus: null,
            toStatus: "PENDING_CONFIRMATION",
            reason: "customer_submit",
          },
        },
      },
    });

    return {
      ok: true,
      publicRef: order.publicRef,
      receiptToken: order.receiptToken,
      status: "PENDING_CONFIRMATION",
      totalMinor: order.totalMinor,
      currency: "MAD",
      orderMode: mode,
    };
  } catch (error) {
    // Race on idempotency unique
    const raced = await prisma.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
    });
    if (raced) {
      return {
        ok: true,
        publicRef: raced.publicRef,
        receiptToken: raced.receiptToken,
        status: "PENDING_CONFIRMATION",
        totalMinor: raced.totalMinor,
        currency: "MAD",
        orderMode: raced.orderMode as "test" | "live",
      };
    }
    console.error("[orders] submit failed", {
      code: "TEMPORARY_FAILURE",
      err: error instanceof Error ? error.message : "unknown",
    });
    return commerceError(
      CommerceErrorCode.TEMPORARY_FAILURE,
      "Could not save the order request. Please retry.",
    );
  }
}
