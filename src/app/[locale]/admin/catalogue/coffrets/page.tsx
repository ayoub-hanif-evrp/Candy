import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { listAdminItems } from "@/lib/catalog/admin-queries";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { createPackAction } from "@/app/[locale]/admin/catalog-actions";

export default async function AdminPacksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const data = await listAdminItems({ kind: "pack", pageSize: 50 });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl">{t("packs")}</h1>
        <form action={createPackAction}>
          <input type="hidden" name="locale" value={locale} />
          <button className="min-h-11 rounded-[0.5rem] bg-brand px-4 text-sm text-surface">
            {t("createPack")}
          </button>
        </form>
      </div>
      <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
        {data.rows.map((row) => {
          const name =
            row.revision?.translations.find((item) => item.locale === locale)?.name ??
            row.item.id;
          return (
            <li key={row.item.id}>
              <Link
                href={`/admin/catalogue/coffrets/${row.item.id}`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm no-underline hover:bg-ivory"
              >
                <span className="font-medium">{name}</span>
                <span className="text-muted">{t(row.item.lifecycle)}</span>
                <span className="tabular-nums">
                  {row.commercial?.priceMinor != null
                    ? formatMad(row.commercial.priceMinor, locale)
                    : "—"}
                </span>
              </Link>
            </li>
          );
        })}
        {data.rows.length === 0 ? (
          <li className="px-4 py-6 text-sm text-muted">{t("emptyPacks")}</li>
        ) : null}
      </ul>
    </div>
  );
}
