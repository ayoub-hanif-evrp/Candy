import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPageShell } from "@/components/storefront/LegalPageShell";

export default async function ConfidentialitePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");

  return (
    <LegalPageShell eyebrow={t("privacyEyebrow")} title={t("privacyTitle")}>
      <p>{t("privacyIntro")}</p>
      <ul className="list-disc space-y-2 ps-5">
        <li>{t("privacyData")}</li>
        <li>{t("privacyPurpose")}</li>
        <li>{t("privacyShare")}</li>
        <li>{t("privacyRights")}</li>
      </ul>
      <p className="text-sm text-muted">{t("privacyDisclaimer")}</p>
    </LegalPageShell>
  );
}
