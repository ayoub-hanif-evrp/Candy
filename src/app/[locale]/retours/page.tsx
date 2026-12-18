import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPageShell } from "@/components/storefront/LegalPageShell";

export default async function RetoursPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");

  return (
    <LegalPageShell eyebrow={t("returnsEyebrow")} title={t("returnsTitle")}>
      <p>{t("returnsIntro")}</p>
      <ul className="list-disc space-y-2 ps-5">
        <li>{t("returnsWindow")}</li>
        <li>{t("returnsCondition")}</li>
        <li>{t("returnsContact")}</li>
      </ul>
      <p className="text-sm text-muted">{t("returnsDisclaimer")}</p>
    </LegalPageShell>
  );
}
