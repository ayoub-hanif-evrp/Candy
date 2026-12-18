import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPageShell } from "@/components/storefront/LegalPageShell";
import { siteConfig } from "@/config/site";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";

export default async function LivraisonPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");
  const threshold = siteConfig.freeShippingThresholdMinor;

  return (
    <LegalPageShell eyebrow={t("deliveryEyebrow")} title={t("deliveryTitle")}>
      <p>{t("deliveryIntro")}</p>
      <ul className="list-disc space-y-2 ps-5">
        <li>
          {t("deliveryCasa", { hours: siteConfig.deliveryCopy.casaHours })}
        </li>
        <li>
          {t("deliveryOther", { hours: siteConfig.deliveryCopy.otherHours })}
        </li>
        <li>{t("deliveryCod")}</li>
        {threshold > 0 ? (
          <li>
            {t("deliveryFree", {
              amount: formatMad(threshold, locale as AppLocale),
            })}
          </li>
        ) : (
          <li>{t("deliveryFeesAdmin")}</li>
        )}
      </ul>
      <p className="text-sm text-muted">{t("deliveryConfirm")}</p>
    </LegalPageShell>
  );
}
