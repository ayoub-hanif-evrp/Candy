"use client";

import { usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { siteConfig, whatsappHref } from "@/config/site";

export function WhatsAppFab() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("contact");

  if (pathname.startsWith("/admin") || pathname.startsWith("/commande")) {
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
      className="fixed bottom-5 end-5 z-50 inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-md)] bg-brand px-4 py-3 text-sm font-medium text-surface no-underline shadow-[var(--shadow-lift)] transition hover:bg-brand-deep"
      style={{ animation: "candy-soft-pulse 2.8s ease-in-out infinite" }}
      aria-label={t("whatsappAria")}
    >
      <span aria-hidden className="text-base">
        ✦
      </span>
      <span className="hidden sm:inline">{t("whatsappCta")}</span>
      <span className="sm:hidden">{t("whatsappShort")}</span>
      <span className="sr-only">{siteConfig.contact.phoneDisplay}</span>
    </a>
  );
}
