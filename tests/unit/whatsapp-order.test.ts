import { describe, expect, it } from "vitest";
import {
  digitsOnly,
  formatWhatsAppOrderMessage,
  isLongWhatsAppMessage,
  isValidWhatsAppNumber,
  whatsappChatUrl,
} from "@/lib/commerce/whatsapp";

const cart = [
  {
    kind: "product" as const,
    title: "Gommage à l’Aker Fassi",
    quantity: 2,
    unitPriceMinor: 9550,
    lineTotalMinor: 19100,
  },
  {
    kind: "pack" as const,
    title: "Coffret Hammam marocain",
    quantity: 1,
    unitPriceMinor: 38900,
    lineTotalMinor: 38900,
  },
];

describe("whatsapp order message", () => {
  it("formats French totals with a box charged once", () => {
    const text = formatWhatsAppOrderMessage("fr", cart, 58000);
    expect(text).toBe(
      [
        "Bonjour Candy 👋",
        "*Commande depuis le site*",
        "",
        "*Panier*",
        "────────",
        "*1) Gommage à l’Aker Fassi* (produit)",
        "Quantité : 2",
        "Prix unitaire : 95,50 DH",
        "Total : 191 DH",
        "",
        "*2) Coffret Hammam marocain* (coffret)",
        "Quantité : 1",
        "Prix unitaire : 389 DH",
        "Total : 389 DH",
        "",
        "*Récapitulatif*",
        "────────",
        "Sous-total estimé hors livraison : *580 DH*",
        "Paiement à la livraison.",
        "Livraison et prix final à confirmer.",
        "",
        "Pouvez-vous me confirmer la disponibilité, la livraison et le prix final ?",
        "Merci !",
      ].join("\n"),
    );
    expect(text).not.toContain("téléphone");
  });

  it("formats Arabic copy and preserves special characters", () => {
    const text = formatWhatsAppOrderMessage(
      "ar",
      [
        {
          kind: "product",
          title: "كوماج بالعكر الفاسي & ورد",
          quantity: 2,
          unitPriceMinor: 9550,
          lineTotalMinor: 19100,
        },
      ],
      19100,
    );
    expect(text).toContain("السلام عليكم كاندي");
    expect(text).toContain("*السلة*");
    expect(text).toContain("*1) كوماج بالعكر الفاسي & ورد* (منتج)");
    expect(text).toContain("الكمية: 2");
    expect(text).toContain("ثمن الوحدة:");
    expect(text).toContain("المجموع:");
    expect(text).toContain("*الخلاصة*");
    expect(text).toContain("د.م.");
    expect(text.split("\n").length).toBeGreaterThan(10);
    expect(isLongWhatsAppMessage(text)).toBe(false);

    const threeItems = formatWhatsAppOrderMessage(
      "ar",
      [
        {
          kind: "product",
          title: "سيروم الزيوت الطبيعية",
          quantity: 1,
          unitPriceMinor: 14900,
          lineTotalMinor: 14900,
        },
        {
          kind: "product",
          title: "كوماج بالعكر الفاسي",
          quantity: 1,
          unitPriceMinor: 9500,
          lineTotalMinor: 9500,
        },
        {
          kind: "pack",
          title: "باك الحمام المغربي",
          quantity: 2,
          unitPriceMinor: 38900,
          lineTotalMinor: 77800,
        },
      ],
      102200,
    );
    expect(threeItems).toContain("*3) باك الحمام المغربي* (علبة)");
    expect(isLongWhatsAppMessage(threeItems)).toBe(false);
  });

  it("encodes the chat URL once and validates recipients", () => {
    const text = "Bonjour Candy & cliente";
    const url = whatsappChatUrl("212000000001", text);
    expect(url.startsWith("https://wa.me/212000000001?text=")).toBe(true);
    expect(decodeURIComponent(url.split("text=")[1] ?? "")).toBe(text);
    expect(url.includes("%2520")).toBe(false);
    expect(isValidWhatsAppNumber("212-603-471-007")).toBe(true);
    expect(isValidWhatsAppNumber("123")).toBe(false);
    expect(digitsOnly("+212 603")).toBe("212603");
    expect(isLongWhatsAppMessage("x".repeat(2000))).toBe(false);
    expect(isLongWhatsAppMessage("x".repeat(3300))).toBe(true);
  });
});
