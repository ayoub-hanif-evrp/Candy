import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";

export type WhatsAppCartLine = {
  kind: "product" | "pack";
  title: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
};

const LONG_MESSAGE_CHARS = 3200;
const RULE = "────────";

export function digitsOnly(value: string | undefined | null): string {
  return (value ?? "").replace(/\D/g, "");
}

export function isValidWhatsAppNumber(value: string | undefined | null): boolean {
  const digits = digitsOnly(value);
  return digits.length >= 10 && digits.length <= 15;
}

export function resolveWhatsAppRecipient(mode: "disabled" | "test" | "live"): {
  ok: true;
  digits: string;
} | { ok: false; reason: "missing" | "invalid" | "disabled" } {
  if (mode === "disabled") return { ok: false, reason: "disabled" };
  const raw =
    mode === "test"
      ? process.env.CANDY_WHATSAPP_TEST
      : process.env.NEXT_PUBLIC_CANDY_WHATSAPP;
  if (!raw?.trim()) return { ok: false, reason: "missing" };
  if (!isValidWhatsAppNumber(raw)) return { ok: false, reason: "invalid" };
  return { ok: true, digits: digitsOnly(raw) };
}

function formatCartBlock(
  locale: AppLocale,
  lines: WhatsAppCartLine[],
  money: (minor: number) => string,
) {
  return lines.flatMap((line, index) => {
    const kind =
      locale === "ar"
        ? line.kind === "pack"
          ? "علبة"
          : "منتج"
        : line.kind === "pack"
          ? "coffret"
          : "produit";
    if (locale === "ar") {
      return [
        `*${index + 1}) ${line.title}* (${kind})`,
        `الكمية: ${line.quantity}`,
        `ثمن الوحدة: ${money(line.unitPriceMinor)}`,
        `المجموع: ${money(line.lineTotalMinor)}`,
        "",
      ];
    }
    return [
      `*${index + 1}) ${line.title}* (${kind})`,
      `Quantité : ${line.quantity}`,
      `Prix unitaire : ${money(line.unitPriceMinor)}`,
      `Total : ${money(line.lineTotalMinor)}`,
      "",
    ];
  });
}

export function formatWhatsAppOrderMessage(
  locale: AppLocale,
  lines: WhatsAppCartLine[],
  subtotalMinor: number,
): string {
  const money = (minor: number) => formatMad(minor, locale);
  const blocks = formatCartBlock(locale, lines, money);

  if (locale === "ar") {
    return [
      "السلام عليكم كاندي 👋",
      "*طلب من الموقع*",
      "",
      "*السلة*",
      RULE,
      ...blocks,
      "*الخلاصة*",
      RULE,
      `المجموع التقريبي بلا توصيل: *${money(subtotalMinor)}*`,
      "الأداء عند الاستلام.",
      "التوصيل والثمن النهائي يُؤكدان لاحقاً.",
      "",
      "واش ممكن تأكدو ليا التوفر، التوصيل والثمن النهائي؟",
      "شكراً!",
    ].join("\n");
  }

  return [
    "Bonjour Candy 👋",
    "*Commande depuis le site*",
    "",
    "*Panier*",
    RULE,
    ...blocks,
    "*Récapitulatif*",
    RULE,
    `Sous-total estimé hors livraison : *${money(subtotalMinor)}*`,
    "Paiement à la livraison.",
    "Livraison et prix final à confirmer.",
    "",
    "Pouvez-vous me confirmer la disponibilité, la livraison et le prix final ?",
    "Merci !",
  ].join("\n");
}

export function whatsappChatUrl(digits: string, text?: string): string {
  const base = `https://wa.me/${digitsOnly(digits)}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function isLongWhatsAppMessage(text: string): boolean {
  return encodeURIComponent(text).length > LONG_MESSAGE_CHARS;
}
