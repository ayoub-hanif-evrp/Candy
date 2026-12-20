import { prisma } from "@/lib/db";
import {
  CommerceErrorCode,
  commerceError,
  type QuoteRequest,
  type QuoteResponse,
  type CommerceError,
} from "./contracts";
import {
  aggregateComponentDemand,
  resolveOffers,
} from "./catalogue-commercial";
import { canFulfillDemand, getStockMap, packAvailability } from "./inventory";
import { getOrderMode, isOrderingEnabled } from "./order-mode";
import { hashFingerprint } from "./fingerprint";
import { siteConfig } from "@/config/site";

const QUOTE_TTL_MS = 15 * 60 * 1000;

export async function buildQuote(
  input: QuoteRequest,
): Promise<QuoteResponse | CommerceError> {
  if (!isOrderingEnabled()) {
    return commerceError(
      CommerceErrorCode.ORDER_DISABLED,
      "Ordering is disabled until CANDY_ORDER_MODE is test or live.",
    );
  }

  const { offers, errors } = await resolveOffers(input.lines);
  if (errors.length) {
    return commerceError(
      CommerceErrorCode.ITEM_UNAVAILABLE,
      "One or more items are unknown.",
      { errors },
    );
  }

  const stock = await getStockMap();
  const quoteLines = [];
  const paired: { quantity: number; offer: (typeof offers)[number] }[] = [];

  for (let i = 0; i < input.lines.length; i++) {
    const line = input.lines[i];
    const offer = offers[i];
    if (!offer.published || !offer.orderable || offer.priceMinor == null) {
      return commerceError(
        CommerceErrorCode.ITEM_UNAVAILABLE,
        `Item ${offer.id} is not orderable or has no price.`,
        { itemId: offer.id },
      );
    }

    const maxAvail =
      offer.kind === "pack"
        ? packAvailability(offer, stock)
        : (stock.get(offer.id)?.available ?? 0);

    if (maxAvail < line.quantity) {
      return commerceError(
        CommerceErrorCode.ITEM_UNAVAILABLE,
        `Insufficient availability for ${offer.id}.`,
        { itemId: offer.id, available: maxAvail },
      );
    }

    const unitPriceMinor = offer.priceMinor;
    quoteLines.push({
      id: offer.id,
      kind: offer.kind,
      titleFr: offer.titleFr,
      titleAr: offer.titleAr,
      quantity: line.quantity,
      unitPriceMinor,
      lineTotalMinor: unitPriceMinor * line.quantity,
      orderable: true,
      thumbSrc: offer.thumbSrc,
    });
    paired.push({ quantity: line.quantity, offer });
  }

  const demand = aggregateComponentDemand(paired);
  const stockCheck = canFulfillDemand(demand, stock);
  if (!stockCheck.ok) {
    return commerceError(
      CommerceErrorCode.ITEM_UNAVAILABLE,
      "Shared component stock is insufficient for this cart.",
      { shortfalls: stockCheck.shortfalls },
    );
  }

  let shippingMinor = 0;
  let zoneKey: string | null = null;
  let zoneLabelFr: string | null = null;
  let zoneLabelAr: string | null = null;
  const warnings: string[] = [];

  if (input.zoneKey) {
    const zone = await prisma.deliveryZone.findUnique({
      where: { key: input.zoneKey },
    });
    if (!zone || !zone.enabled) {
      return commerceError(
        CommerceErrorCode.UNSUPPORTED_ZONE,
        "Delivery zone is not available.",
        { zoneKey: input.zoneKey },
      );
    }
    shippingMinor = zone.feeMinor;
    zoneKey = zone.key;
    zoneLabelFr = zone.labelFr;
    zoneLabelAr = zone.labelAr;
  }

  const subtotalMinor = quoteLines.reduce((s, l) => s + l.lineTotalMinor, 0);
  const freeShipAt = siteConfig.freeShippingThresholdMinor;
  if (
    freeShipAt > 0 &&
    subtotalMinor >= freeShipAt &&
    shippingMinor > 0
  ) {
    shippingMinor = 0;
    warnings.push("FREE_SHIPPING");
  }
  const totalMinor = subtotalMinor + shippingMinor;
  const fingerprint = hashFingerprint({
    lines: quoteLines.map((l, index) => ({
      id: l.id,
      qty: l.quantity,
      unit: l.unitPriceMinor,
      recipe: paired[index]?.offer.recipeKey ?? "",
    })),
    shippingMinor,
    zoneKey,
    mode: getOrderMode(),
  });

  return {
    ok: true,
    quoteId: fingerprint.slice(0, 16),
    fingerprint,
    expiresAt: new Date(Date.now() + QUOTE_TTL_MS).toISOString(),
    lines: quoteLines,
    money: {
      subtotalMinor,
      shippingMinor,
      totalMinor,
      currency: "MAD",
    },
    zoneKey,
    zoneLabelFr,
    zoneLabelAr,
    orderMode: getOrderMode() as "disabled" | "test" | "live",
    warnings: [
      ...(getOrderMode() === "test" ? ["TEST_MODE"] : []),
      ...warnings,
    ],
  };
}
