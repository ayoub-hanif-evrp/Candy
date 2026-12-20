import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { loadAdminItem } from "@/lib/catalog/admin-queries";
import { prisma } from "@/lib/db";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PackPreviewPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");
  const data = await loadAdminItem(id);
  if (!data?.revision) notFound();
  const translation =
    data.revision.translations.find((row) => row.locale === locale) ??
    data.revision.translations[0];
  const cover = data.revision.media.find((row) => row.isCover) ?? data.revision.media[0];
  const units = await prisma.catalogItem.findMany({
    where: { id: { in: data.revision.components.map((row) => row.stockUnitId) } },
    include: {
      revisions: {
        include: { translations: true },
        orderBy: { revisionNumber: "desc" },
        take: 1,
      },
    },
  });
  const unitName = (id: string) =>
    units
      .find((row) => row.id === id)
      ?.revisions[0]?.translations.find((row) => row.locale === locale)?.name ?? id;
  const draftPrice = data.item.draftPriceMinor ?? data.commercial?.priceMinor ?? null;

  return (
    <article className="mx-auto max-w-3xl space-y-4 rounded-[0.75rem] bg-surface p-6 hairline">
      <p className="text-sm text-muted">{t("previewDraft")}</p>
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover.asset.publicPath}
          alt={locale === "ar" ? cover.altAr : cover.altFr}
          className="mx-auto max-h-[28rem] object-contain"
        />
      ) : null}
      <h1 className="font-display text-3xl">{translation?.name}</h1>
      <p>{translation?.shortDescription}</p>
      {draftPrice != null ? (
        <p className="tabular-nums">{formatMad(draftPrice, locale as AppLocale)}</p>
      ) : null}
      <ul className="text-sm">
        {data.revision.components.map((row) => (
          <li key={row.id}>
            {unitName(row.stockUnitId)} × {row.quantity}
            {row.isGift ? ` · ${t("gift")}` : ""}
          </li>
        ))}
      </ul>
    </article>
  );
}
