import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPageShell } from "@/components/storefront/LegalPageShell";

export default async function CgvPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");

  return (
    <LegalPageShell eyebrow={t("cgvEyebrow")} title={t("cgvTitle")}>
      <p>{t("cgvIntro")}</p>
      <h2 className="font-display text-2xl text-espresso pt-4">{t("cgvOrders")}</h2>
      <p>{t("cgvOrdersBody")}</p>
      <h2 className="font-display text-2xl text-espresso pt-4">{t("cgvPayment")}</h2>
      <p>{t("cgvPaymentBody")}</p>
      <h2 className="font-display text-2xl text-espresso pt-4">{t("cgvPrices")}</h2>
      <p>{t("cgvPricesBody")}</p>
      <p className="text-sm text-muted pt-4">{t("cgvDisclaimer")}</p>
    </LegalPageShell>
  );
}
