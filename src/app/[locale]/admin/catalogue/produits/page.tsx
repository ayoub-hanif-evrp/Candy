import Image from "next/image";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { listAdminItems } from "@/lib/catalog/admin-queries";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { CatalogSearch, RowMenu } from "@/components/admin/CatalogListTools";
import {
  archiveProductAction,
  createProductAction,
  duplicateProductAction,
  restoreProductAction,
  unpublishProductAction,
} from "@/app/[locale]/admin/catalog-actions";

export default async function AdminProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; status?: string; page?: string; category?: string }>;
}) {
  const { locale: localeParam } = await params;
  const query = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const page = Number(query.page ?? 1);
  const archived = query.status === "archived";
  const data = await listAdminItems({
    kind: "product",
    q: query.q,
    status: archived ? "archived" : undefined,
    categoryId: query.category,
    page,
    pageSize: 12,
  });
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl">
          {t("products")}{" "}
          <span className="text-xl text-muted">({data.total})</span>
        </h1>
        <form action={createProductAction}>
          <input type="hidden" name="locale" value={locale} />
          <button className="min-h-11 rounded-[0.75rem] bg-brand px-4 text-sm text-surface">
            {t("newProduct")}
          </button>
        </form>
      </div>

      <CatalogSearch
        initialQuery={query.q ?? ""}
        placeholder={t("searchProduct")}
        archivedLabel={archived ? t("showCurrent") : t("showArchived")}
        showArchived={archived}
      />

      <div className="hidden overflow-hidden rounded-[0.75rem] bg-surface hairline md:block">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-border text-muted">
            <tr>
              <th className="px-3 py-3 font-medium">{t("photoAndName")}</th>
              <th className="px-3 py-3 font-medium">{t("categoriesLabel")}</th>
              <th className="px-3 py-3 text-end font-medium">{t("price")}</th>
              <th className="px-3 py-3 font-medium">{t("status")}</th>
              <th className="px-3 py-3 font-medium">
                <span className="sr-only">{t("action")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => {
              const name =
                row.revision?.translations.find((item) => item.locale === locale)?.name ??
                row.item.id;
              const categoryNames = row.item.categories
                .map(
                  (entry) =>
                    entry.category.translations.find((item) => item.locale === locale)?.name,
                )
                .filter(Boolean)
                .join(", ");
              const price =
                row.item.draftPriceMinor ?? row.commercial?.priceMinor ?? null;
              return (
                <tr key={row.item.id} className="border-b border-border last:border-0">
                  <td className="px-3 py-2">
                    <Link
                      href={`/admin/catalogue/produits/${row.item.id}`}
                      className="flex min-h-11 items-center gap-3 text-espresso no-underline hover:text-brand"
                    >
                      {row.cover ? (
                        <Image
                          src={row.cover.asset.thumbPath}
                          alt=""
                          width={44}
                          height={44}
                          className="size-11 rounded object-contain"
                        />
                      ) : (
                        <span className="size-11 rounded bg-ivory" />
                      )}
                      <span>{name}</span>
                    </Link>
                  </td>
                  <td className="px-3 py-2">{categoryNames || "—"}</td>
                  <td className="px-3 py-2 text-end tabular-nums">
                    {price != null ? formatMad(price, locale) : "—"}
                  </td>
                  <td className="px-3 py-2">{t(row.item.lifecycle)}</td>
                  <td className="px-3 py-2">
                    <RowMenu label={t("action")}>
                      <form action={duplicateProductAction}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="itemId" value={row.item.id} />
                        <button className="flex min-h-11 w-full items-center px-3 text-start">
                          {t("duplicateDraft")}
                        </button>
                      </form>
                      {row.item.lifecycle === "published" ? (
                        <form action={unpublishProductAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="itemId" value={row.item.id} />
                          <button className="flex min-h-11 w-full items-center px-3 text-start">
                            {t("hide")}
                          </button>
                        </form>
                      ) : null}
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

      <ul className="space-y-2 md:hidden">
        {data.rows.map((row) => {
          const name =
            row.revision?.translations.find((item) => item.locale === locale)?.name ??
            row.item.id;
          const price = row.item.draftPriceMinor ?? row.commercial?.priceMinor ?? null;
          return (
            <li
              key={row.item.id}
              className="flex items-center gap-3 rounded-[0.75rem] bg-surface px-3 py-2 hairline"
            >
              <Link
                href={`/admin/catalogue/produits/${row.item.id}`}
                className="flex min-w-0 flex-1 items-center gap-3 no-underline"
              >
                {row.cover ? (
                  <Image
                    src={row.cover.asset.thumbPath}
                    alt=""
                    width={44}
                    height={44}
                    className="size-11 rounded object-contain"
                  />
                ) : (
                  <span className="size-11 rounded bg-ivory" />
                )}
                <span className="min-w-0">
                  <span className="block truncate font-medium text-espresso">{name}</span>
                  <span className="block text-sm text-muted">
                    {price != null ? formatMad(price, locale) : "—"} · {t(row.item.lifecycle)}
                  </span>
                </span>
              </Link>
              <RowMenu label={t("action")}>
                <form action={duplicateProductAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="itemId" value={row.item.id} />
                  <button className="flex min-h-11 w-full items-center px-3 text-start">
                    {t("duplicateDraft")}
                  </button>
                </form>
                {row.item.lifecycle === "published" ? (
                  <form action={unpublishProductAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="itemId" value={row.item.id} />
                    <button className="flex min-h-11 w-full items-center px-3 text-start">
                      {t("hide")}
                    </button>
                  </form>
                ) : null}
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
            </li>
          );
        })}
      </ul>
      {data.rows.length === 0 ? (
        <p className="text-sm text-muted">{t("emptyProducts")}</p>
      ) : null}
      {pages > 1 ? (
        <div className="flex gap-3 text-sm">
          {page > 1 ? (
            <Link
              href={`/admin/catalogue/produits?page=${page - 1}${query.q ? `&q=${encodeURIComponent(query.q)}` : ""}${query.category ? `&category=${query.category}` : ""}`}
              className="text-brand no-underline"
            >
              {t("prevPage")}
            </Link>
          ) : null}
          <span className="text-muted">
            {t("page")} {page}/{pages}
          </span>
          {page < pages ? (
            <Link
              href={`/admin/catalogue/produits?page=${page + 1}${query.q ? `&q=${encodeURIComponent(query.q)}` : ""}${query.category ? `&category=${query.category}` : ""}`}
              className="text-brand no-underline"
            >
              {t("nextPage")}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
