import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPageShell } from "@/components/storefront/LegalPageShell";
import { siteConfig, whatsappHref } from "@/config/site";
import { buttonClassName } from "@/components/ui/Button";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");

  return (
    <LegalPageShell eyebrow={t("eyebrow")} title={t("title")}>
      <p>{t("intro")}</p>
      <ul className="space-y-3 text-espresso">
        <li>
          <span className="eyebrow block mb-1">{t("whatsappLabel")}</span>
          <a
            href={whatsappHref()}
            className="text-brand no-underline hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {siteConfig.contact.phoneDisplay}
          </a>
        </li>
        <li>
          <span className="eyebrow block mb-1">{t("emailLabel")}</span>
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="text-brand no-underline hover:underline"
          >
            {siteConfig.contact.email}
          </a>
        </li>
        <li>
          <span className="eyebrow block mb-1">{t("cityLabel")}</span>
          {siteConfig.contact.city}
        </li>
      </ul>
      <p className="text-sm text-muted">{t("hours")}</p>
      <a
        href={whatsappHref(
          locale === "ar"
            ? "مرحبا كاندي"
            : "Bonjour candy., je vous contacte depuis le site.",
        )}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClassName("primary", "no-underline mt-4")}
      >
        {t("whatsappCta")}
      </a>
    </LegalPageShell>
  );
}
