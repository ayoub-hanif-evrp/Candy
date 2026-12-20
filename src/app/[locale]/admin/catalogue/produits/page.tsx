import Image from "next/image";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { listAdminItems } from "@/lib/catalog/admin-queries";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import { formatDhInput } from "@/lib/money-parse";
import type { AppLocale } from "@/i18n/routing";
import { formatAdminDate } from "@/lib/admin/time";
import { prisma } from "@/lib/db";
import {
  bulkCatalogAction,
  createProductAction,
  duplicateProductAction,
  quickPriceAction,
} from "@/app/[locale]/admin/catalog-actions";

export default async function AdminProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; status?: string; missing?: string; page?: string }>;
}) {
  const { locale: localeParam } = await params;
  const query = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const page = Number(query.page ?? 1);
  const data = await listAdminItems({
    kind: "product",
    q: query.q,
    status: query.status,
    missing: query.missing,
    page,
  });
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const categories = await prisma.category.findMany({
    where: { lifecycle: { not: "archived" } },
    include: { translations: true },
    orderBy: { sortOrder: "asc" },
  });
  const qs = new URLSearchParams();
  if (query.q) qs.set("q", query.q);
  if (query.status) qs.set("status", query.status);
  if (query.missing) qs.set("missing", query.missing);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl">{t("products")}</h1>
        <form action={createProductAction} className="flex flex-wrap gap-2">
          <input type="hidden" name="locale" value={locale} />
          <input
            name="nameFr"
            placeholder={t("nameFr")}
            className="min-h-11 rounded border border-border px-3 text-sm"
          />
          <input
            name="nameAr"
            placeholder={t("nameAr")}
            className="min-h-11 rounded border border-border px-3 text-sm"
          />
          <button className="min-h-11 rounded-[0.5rem] bg-brand px-4 text-sm text-surface">
            {t("addProduct")}
          </button>
        </form>
      </div>
      <form className="flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={query.q}
          placeholder={t("searchPlaceholder")}
          className="min-h-11 rounded-[0.5rem] border border-border bg-surface px-3 text-sm"
        />
        <select
          name="status"
          defaultValue={query.status ?? "active"}
          className="min-h-11 rounded-[0.5rem] border border-border bg-surface px-3 text-sm"
        >
          <option value="active">{t("activeItems")}</option>
          <option value="all">{t("all")}</option>
          <option value="draft">{t("draft")}</option>
          <option value="published">{t("published")}</option>
          <option value="archived">{t("archived")}</option>
        </select>
        <select
          name="missing"
          defaultValue={query.missing ?? ""}
          className="min-h-11 rounded-[0.5rem] border border-border bg-surface px-3 text-sm"
        >
          <option value="">{t("filter")}</option>
          <option value="image">{t("missingImage")}</option>
          <option value="translation">{t("missingTranslation")}</option>
          <option value="low">{t("lowStock")}</option>
        </select>
        <button className="min-h-11 rounded-[0.5rem] bg-brand px-4 text-sm text-surface">
          {t("filter")}
        </button>
      </form>

      <form id="bulk-catalog" action={bulkCatalogAction} className="space-y-4">
        <input type="hidden" name="locale" value={locale} />
        <div className="flex flex-wrap gap-2">
          <select
            name="bulkAction"
            className="min-h-11 rounded border border-border bg-surface px-3 text-sm"
          >
            <option value="categorize">{t("bulkCategorize")}</option>
            <option value="publish">{t("bulkPublish")}</option>
          </select>
          <select
            name="categoryId"
            className="min-h-11 rounded border border-border bg-surface px-3 text-sm"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.translations.find((row) => row.locale === locale)?.name}
              </option>
            ))}
          </select>
          <button className="min-h-11 rounded bg-brand px-4 text-sm text-surface">{t("apply")}</button>
        </div>
      </form>

        <div className="hidden overflow-x-auto rounded-[0.75rem] bg-surface hairline md:block">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-border text-muted">
              <tr>
                <th className="px-3 py-3 font-medium">{t("select")}</th>
                <th className="px-3 py-3 font-medium">{t("photo")}</th>
                <th className="px-3 py-3 font-medium">{t("products")}</th>
                <th className="px-3 py-3 font-medium">{t("sku")}</th>
                <th className="px-3 py-3 font-medium">{t("categoriesLabel")}</th>
                <th className="px-3 py-3 font-medium">{t("price")}</th>
                <th className="px-3 py-3 font-medium">{t("available")}</th>
                <th className="px-3 py-3 font-medium">{t("status")}</th>
                <th className="px-3 py-3 font-medium">{t("updated")}</th>
                <th className="px-3 py-3 font-medium">{t("action")}</th>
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
                return (
                  <tr key={row.item.id} className="border-b border-border last:border-0">
                    <td className="px-3 py-3">
                      <input form="bulk-catalog" type="checkbox" name="itemId" value={row.item.id} />
                    </td>
                    <td className="px-3 py-3">
                      {row.cover ? (
                        <Image
                          src={row.cover.asset.thumbPath}
                          alt=""
                          width={48}
                          height={48}
                          className="size-12 rounded object-contain"
                        />
                      ) : (
                        <span className="text-xs text-muted">{t("missingImage")}</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <Link
                        href={`/admin/catalogue/produits/${row.item.id}`}
                        className="text-espresso no-underline hover:text-brand"
                      >
                        {name}
                      </Link>
                    </td>
                    <td className="px-3 py-3 tabular-nums">{row.item.sku}</td>
                    <td className="px-3 py-3">{categoryNames || "—"}</td>
                    <td className="px-3 py-3 tabular-nums">
                      {row.commercial?.priceMinor != null
                        ? formatMad(row.commercial.priceMinor, locale)
                        : "—"}
                    </td>
                    <td className="px-3 py-3 tabular-nums">{row.available ?? "—"}</td>
                    <td className="px-3 py-3">{t(row.item.lifecycle)}</td>
                    <td className="px-3 py-3 text-muted">
                      {formatAdminDate(row.item.updatedAt, locale)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex min-w-44 flex-col gap-2">
                        <form action={quickPriceAction} className="flex gap-2">
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="itemId" value={row.item.id} />
                          <input
                            name="priceDh"
                            defaultValue={formatDhInput(row.commercial?.priceMinor ?? null)}
                            aria-label={t("quickPrice")}
                            className="w-20 rounded border border-border px-2 py-1"
                          />
                          <button className="text-brand">{t("quickPrice")}</button>
                        </form>
                        <form action={duplicateProductAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="itemId" value={row.item.id} />
                          <button className="text-brand">{t("duplicate")}</button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      <ul className="space-y-3 md:hidden">
        {data.rows.map((row) => {
          const name =
            row.revision?.translations.find((item) => item.locale === locale)?.name ??
            row.item.id;
          return (
            <li key={row.item.id} className="rounded-[0.75rem] bg-surface p-4 hairline">
              <label className="mb-2 flex items-center gap-2 text-sm">
                <input form="bulk-catalog" type="checkbox" name="itemId" value={row.item.id} />
                {t("select")}
              </label>
              <Link
                href={`/admin/catalogue/produits/${row.item.id}`}
                className="font-medium text-espresso no-underline"
              >
                {name}
              </Link>
              <p className="mt-1 text-sm text-muted">
                {row.item.sku} · {t(row.item.lifecycle)}
              </p>
              <form action={quickPriceAction} className="mt-3 flex gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="itemId" value={row.item.id} />
                <input
                  name="priceDh"
                  defaultValue={formatDhInput(row.commercial?.priceMinor ?? null)}
                  className="w-24 rounded border border-border px-2 py-1"
                />
                <button className="text-sm text-brand">{t("quickPrice")}</button>
              </form>
              <form action={duplicateProductAction} className="mt-3">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="itemId" value={row.item.id} />
                <button className="text-sm text-brand">{t("duplicate")}</button>
              </form>
            </li>
          );
        })}
      </ul>
      {data.rows.length === 0 ? (
        <p className="text-sm text-muted">{t("emptyProducts")}</p>
      ) : null}
      <div className="flex gap-3 text-sm">
        {page > 1 ? (
          <Link
            href={`/admin/catalogue/produits?${qs.toString()}${qs.toString() ? "&" : ""}page=${page - 1}`}
          >
            {t("prevPage")}
          </Link>
        ) : null}
        <span>
          {t("page")} {page}/{pages}
        </span>
        {page < pages ? (
          <Link
            href={`/admin/catalogue/produits?${qs.toString()}${qs.toString() ? "&" : ""}page=${page + 1}`}
          >
            {t("nextPage")}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
