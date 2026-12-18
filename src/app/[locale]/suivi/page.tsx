import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPageShell } from "@/components/storefront/LegalPageShell";
import { OrderTrackClient } from "@/components/storefront/OrderTrackClient";

export default async function SuiviPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("track");

  return (
    <LegalPageShell eyebrow={t("eyebrow")} title={t("title")}>
      <p>{t("intro")}</p>
      <OrderTrackClient />
    </LegalPageShell>
  );
}
