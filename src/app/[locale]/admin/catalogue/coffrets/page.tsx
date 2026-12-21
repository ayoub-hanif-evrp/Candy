import Image from "next/image";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import {
  listAdminItems,
  loadPackComponentSummaries,
} from "@/lib/catalog/admin-queries";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { CatalogSearch, RowMenu } from "@/components/admin/CatalogListTools";
import { IncludedItems } from "@/components/admin/IncludedItems";
import {
  archiveProductAction,
  createPackAction,
  duplicateProductAction,
  restoreProductAction,
} from "@/app/[locale]/admin/catalog-actions";

export default async function AdminPacksPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const { locale: localeParam } = await params;
  const query = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const archived = query.status === "archived";
  const data = await listAdminItems({
    kind: "pack",
    q: query.q,
    status: archived ? "archived" : undefined,
    page: Number(query.page ?? 1),
    pageSize: 20,
  });
  const componentIds = data.rows.flatMap(
    (row) => row.revision?.components.map((item) => item.stockUnitId) ?? [],
  );
  const summaries = await loadPackComponentSummaries(locale, componentIds);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl">{t("packs")}</h1>
        <form action={createPackAction}>
          <input type="hidden" name="locale" value={locale} />
          <button className="min-h-11 rounded-[0.75rem] bg-brand px-4 text-sm text-surface">
            {t("newPack")}
          </button>
        </form>
      </div>
      <CatalogSearch
        initialQuery={query.q ?? ""}
        placeholder={t("searchPack")}
        archivedLabel={archived ? t("showCurrent") : t("showArchived")}
        showArchived={archived}
      />
      <ul className="space-y-3 md:hidden">
        {data.rows.map((row) => {
          const name =
            row.revision?.translations.find((item) => item.locale === locale)?.name ??
            row.item.id;
          const included = (row.revision?.components ?? []).map((component) => {
            const summary = summaries.get(component.stockUnitId);
            return {
              id: component.stockUnitId,
              name: summary?.name ?? "",
              thumb: summary?.thumb,
            };
          });
          const price = row.item.draftPriceMinor ?? row.commercial?.priceMinor ?? null;
          return (
            <li key={row.item.id} className="rounded-[0.75rem] bg-surface p-3 hairline">
              <div className="flex items-start gap-3">
                <Link
                  href={`/admin/catalogue/coffrets/${row.item.id}`}
                  className="flex min-w-0 flex-1 items-start gap-3 text-espresso no-underline"
                >
                  {row.cover ? (
                    <Image
                      src={row.cover.asset.thumbPath}
                      alt=""
                      width={48}
                      height={48}
                      className="size-12 shrink-0 rounded object-contain"
                    />
                  ) : (
                    <span className="size-12 shrink-0 rounded bg-ivory" />
                  )}
                  <span className="min-w-0">
                    <span className="block font-medium">{name}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {price != null ? formatMad(price, locale) : "—"} · {t(row.item.lifecycle)}
                    </span>
                  </span>
                </Link>
                <RowMenu label={t("action")}>
                  <Link
                    href={`/admin/catalogue/coffrets/${row.item.id}`}
                    className="flex min-h-11 items-center px-3 no-underline"
                  >
                    {t("edit")}
                  </Link>
                  <form action={duplicateProductAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="itemId" value={row.item.id} />
                    <button className="flex min-h-11 w-full items-center px-3 text-start">
                      {t("duplicateDraft")}
                    </button>
                  </form>
                  {row.item.lifecycle === "archived" ? (
                    <form action={restoreProductAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="itemId" value={row.item.id} />
                      <button className="flex min-h-11 w-full items-center px-3 text-start">
                        {t("restore")}
                      </button>
                    </form>
                  ) : (
                    <form action={archiveProductAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="itemId" value={row.item.id} />
                      <button className="flex min-h-11 w-full items-center px-3 text-start">
                        {t("archive")}
                      </button>
                    </form>
                  )}
                </RowMenu>
              </div>
              <div className="mt-3">
                <IncludedItems items={included} moreLabel={t("moreItems")} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden overflow-hidden rounded-[0.75rem] bg-surface hairline md:block">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-border text-muted">
            <tr>
              <th className="px-3 py-3 font-medium">{t("packs")}</th>
              <th className="px-3 py-3 font-medium">{t("includedProducts")}</th>
              <th className="px-3 py-3 text-end font-medium">{t("price")}</th>
              <th className="px-3 py-3 font-medium">{t("status")}</th>
              <th className="px-3 py-3 font-medium">{t("action")}</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => {
              const name =
                row.revision?.translations.find((item) => item.locale === locale)?.name ??
                row.item.id;
              const included = (row.revision?.components ?? []).map((component) => {
                const summary = summaries.get(component.stockUnitId);
                return {
                  id: component.stockUnitId,
                  name: summary?.name ?? "",
                  thumb: summary?.thumb,
                };
              });
              const price = row.item.draftPriceMinor ?? row.commercial?.priceMinor ?? null;
              return (
                <tr key={row.item.id} className="border-b border-border last:border-0 align-top">
                  <td className="px-3 py-3">
                    <Link
                      href={`/admin/catalogue/coffrets/${row.item.id}`}
                      className="flex items-center gap-3 text-espresso no-underline hover:text-brand"
                    >
                      {row.cover ? (
                        <Image
                          src={row.cover.asset.thumbPath}
                          alt=""
                          width={48}
                          height={48}
                          className="size-12 rounded object-contain"
                        />
                      ) : (
                        <span className="size-12 rounded bg-ivory" />
                      )}
                      <span className="font-medium">{name}</span>
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <IncludedItems items={included} moreLabel={t("moreItems")} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-end tabular-nums">
                    {price != null ? formatMad(price, locale) : "—"}
                  </td>
                  <td className="px-3 py-3">{t(row.item.lifecycle)}</td>
                  <td className="px-3 py-3">
                    <RowMenu label={t("action")}>
                      <Link
                        href={`/admin/catalogue/coffrets/${row.item.id}`}
                        className="flex min-h-11 items-center px-3 no-underline"
                      >
                        {t("edit")}
                      </Link>
                      <form action={duplicateProductAction}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="itemId" value={row.item.id} />
                        <button className="flex min-h-11 w-full items-center px-3 text-start">
                          {t("duplicateDraft")}
                        </button>
                      </form>
                      {row.item.lifecycle === "archived" ? (
                        <form action={restoreProductAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="itemId" value={row.item.id} />
                          <button className="flex min-h-11 w-full items-center px-3 text-start">
                            {t("restore")}
                          </button>
                        </form>
                      ) : (
                        <form action={archiveProductAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="itemId" value={row.item.id} />
                          <button className="flex min-h-11 w-full items-center px-3 text-start">
                            {t("archive")}
                          </button>
                        </form>
                      )}
                    </RowMenu>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {data.rows.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted">{t("emptyPacks")}</p>
      ) : null}
    </div>
  );
}
