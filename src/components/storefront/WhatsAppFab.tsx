"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { whatsappHref } from "@/config/site";

export function WhatsAppFab() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("contact");

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/commande") ||
    pathname.startsWith("/produits/") ||
    pathname.startsWith("/coffrets/")
  ) {
    return null;
  }

  const prefill =
    locale === "ar"
      ? "مرحبا كاندي، أريد مساعدة بخصوص طلب / منتج."
      : "Bonjour candy., j’aimerais de l’aide pour une commande ou un produit.";

  return (
    <a
      href={whatsappHref(prefill)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 end-4 z-40 hidden size-12 items-center justify-center rounded-full bg-brand text-surface shadow-[var(--shadow-soft)] transition-colors hover:bg-brand-deep md:inline-flex"
      aria-label={t("whatsappAria")}
      title={t("whatsappCta")}
    >
      <MessageCircle className="size-5" strokeWidth={1.7} aria-hidden />
    </a>
  );
}
