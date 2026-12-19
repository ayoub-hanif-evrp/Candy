"use client";

import Image from "next/image";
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
      className="candy-wa-live fixed bottom-5 end-5 z-50 inline-flex size-[4.75rem] items-center justify-center overflow-hidden rounded-full bg-canvas shadow-[var(--shadow-lift)] ring-2 ring-brand/80 transition hover:scale-105 hover:ring-brand sm:size-20"
      aria-label={t("whatsappAria")}
      title={t("whatsappCta")}
    >
      <Image
        src="/brand/whatsapp-icon.png"
        alt=""
        width={160}
        height={160}
        className="size-full object-cover object-top"
        aria-hidden
      />
      <span className="sr-only">{siteConfig.contact.phoneDisplay}</span>
    </a>
  );
}
