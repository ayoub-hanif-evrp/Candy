export const siteConfig = {
  name: "candy.",
  arabicName: "كاندي",
  tagline: "Ancient rituals. Modern attitude.",
  arabicTagline: "طقوس الجمال بطريقتك",
  city: "Casablanca",
  currency: "MAD",
  currencyDisplay: {
    fr: "DH",
    ar: "د.م.",
  },
  /** Public contact — override via env for production without code edits. */
  contact: {
    phoneDisplay: process.env.NEXT_PUBLIC_CANDY_PHONE ?? "+212 603-471007",
    phoneE164: process.env.NEXT_PUBLIC_CANDY_PHONE_E164 ?? "+212603471007",
    whatsappE164: process.env.NEXT_PUBLIC_CANDY_WHATSAPP ?? "",
    email: process.env.NEXT_PUBLIC_CANDY_EMAIL ?? "hello@candy.ma",
    city: "Casablanca",
  },
  /**
   * Free shipping when subtotal ≥ threshold (centimes).
   * 0 = disabled. Set via CANDY_FREE_SHIPPING_THRESHOLD_MINOR.
   */
  freeShippingThresholdMinor: Number(
    process.env.CANDY_FREE_SHIPPING_THRESHOLD_MINOR ?? "0",
  ),
  deliveryCopy: {
    casaHours: "24–48h",
    otherHours: "2–4 jours ouvrables",
  },
} as const;

export function whatsappHref(prefill?: string): string {
  const digits = siteConfig.contact.whatsappE164.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return "/contact";
  const text = prefill ? `?text=${encodeURIComponent(prefill)}` : "";
  return `https://wa.me/${digits}${text}`;
}
